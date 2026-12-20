---
title: "Calculadora de Tasa de Interés"
metaTitle: "Calculadora Tasa de Interés 2026 — TIN y TAE"
description: "Despeja el TIN y la TAE real de cualquier préstamo desde la cuota mensual, calcula la rentabilidad anual compuesta requerida con aportaciones o convierte TIN ↔ TAE."
metaDescription: "Calculadora de tasa de interés 2026: despeja el TIN y la TAE real de préstamos, calcula la rentabilidad anual con aportaciones, convierte TIN a TAE y CSV."
metaKeywords: "calculadora tasa de interes 2026, calcular tin y tae prestamo, tasa anual equivalente, rentabilidad requerida, conversor tin tae, tasa de crecimiento anual compuesta"
faqs:
  - question: "¿Cómo puedo despejar el TIN y la TAE reales de un préstamo si solo conozco la cuota mensual?"
    answer: "En el modo Tasa de Préstamo, introduce el capital solicitado, la cuota mensual ofertada, el plazo y las comisiones iniciales. Como el sistema de amortización francés no tiene despeje algebraico directo para el interés, el motor aplica iteración numérica Newton-Raphson para hallar el tipo mensual exacto, el TIN nominal y la TAE efectiva con y sin comisiones."
  - question: "¿Cuál es la diferencia entre TIN, TAE sin comisiones y TAE real con comisión de apertura?"
    answer: "El TIN (Tipo de Interés Nominal) es el porcentaje anual contractual sin efecto de capitalización ni gastos. La TAE básica incorpora la frecuencia de pago mensual: (1 + r_m)^12 − 1. La TAE real conforme a la normativa europea y del Banco de España descuenta además las comisiones de apertura del capital neto recibido, elevando el coste financiero real."
  - question: "¿Cuánto sube la TAE al añadir una comisión de apertura a un préstamo personal?"
    answer: "En un préstamo de 20.000 € con cuota de 410 € al mes durante 60 meses, el TIN implícito es del 8,47 % y la TAE sin gastos es del 8,80 % (4.600,00 € en intereses). Si el banco cobra 500 € de comisión de apertura, la TAE real salta inmediatamente al 9,98 %."
  - question: "¿Por qué la cuota mensual baja en préstamos de 72 u 84 meses suele ser una trampa financiera?"
    answer: "Alargar el plazo reduce la cuota mensual pero multiplica los intereses acumulados. En una financiación de 25.000 € a 450 €/mes durante 72 meses pagas 7.400,00 € en intereses (8,95 % TIN / 9,32 % TAE). Reducir el plazo a 48 meses al mismo tipo ahorra miles de euros en intereses."
  - question: "¿Puedo calcular la tasa requerida de un plan de ahorro con aportaciones mensuales periódicas?"
    answer: "Sí. En la pestaña Tasa de Inversión / Ahorro puedes introducir un capital inicial junto con aportaciones mensuales constantes. Por ejemplo, pasar de 10.000 € iniciales más 250 €/mes a 100.000 € en 15 años exige exactamente una TAE del 6,46 % (6,27 % TIN mensual)."
  - question: "¿Cómo afectan la inflación y el IRPF del ahorro (19 %–28 %) a la rentabilidad bruta necesaria?"
    answer: "Si tu objetivo está expresado en poder adquisitivo actual, aplica la ecuación de Fisher: r_nom = (1 + TAE) × (1 + inflación) − 1. Además, si los rendimientos tributan anualmente al 19 % en la base del ahorro del IRPF, para retener un 8,52 % neto necesitas generar un 10,51 % bruto anual."
  - question: "¿Por qué los microcréditos con comisión fija esconden TAE superiores al 390 %?"
    answer: "Un préstamo rápido de 500 € con una comisión fija de 75 € a devolver en 14 días supone un 15,00 % en solo dos semanas. Anualizado a 365/14 = 26,07 períodos por año equivale a un 391,07 % de TIN anualizado y a un 3.723,66 % de TAE efectiva si se encadena durante un año."
  - question: "¿Qué tasa anual requerida resulta realista según mi perfil de inversión?"
    answer: "Como referencia histórica: hasta el 3,5 % TAE corresponde a letras del Tesoro, depósitos o cuentas remuneradas; del 3,5 % al 6,5 % a carteras mixtas de renta fija y variable; del 6,5 % al 10,0 % a renta variable global diversificada a largo plazo; y superar el 10 % sostenido aconseja ampliar el plazo o aumentar tus aportaciones mensuales."
---

En finanzas personales y análisis bancario, la pregunta decisiva suele plantearse al revés: **¿qué tipo de interés real me está cobrando el banco en esta cuota mensual?** o **¿qué rentabilidad anual compuesta exacta necesito para alcanzar mi meta de ahorro?** Esta **Calculadora de Tasa de Interés 2026** integra tres motores actuariales de precisión para responder ambas preguntas al instante:

1. **Despeje de Tasa de Préstamo (TIN y TAE):** Resuelve el **TIN nominal**, la **TAE efectiva** y la **TAE real con comisión de apertura** a partir de cualquier cuota mensual, plazo y capital, incluyendo una **matriz comparativa de plazos** y exportación a CSV.
2. **Tasa Requerida de Inversión y Ahorro:** Calcula la **TAE exacta** y el **TIN equivalente** en 6 frecuencias de capitalización tanto para inversión única como para **planes con aportaciones mensuales**, integrando el ajuste de **inflación de Fisher** y el **tipo bruto antes del IRPF**.
3. **Conversor TIN ↔ TAE y Detector de Comisiones Fijas:** Convierte instantáneamente entre tipo nominal y efectivo (`Anual` a `Continuo`) y destapa la TAE real de microcréditos y pagos aplazados con comisión fija.

---

## 1. Cómo Despejar el TIN y la TAE Real de un Préstamo

En un préstamo de cuota constante (sistema francés), la mensualidad $M$, el capital $P$, el tipo mensual $r_m$ y el número de cuotas $n$ cumplen:

$$M = P \cdot \frac{r_m (1 + r_m)^n}{(1 + r_m)^n - 1}$$

Nuestra calculadora despeja $r_m$ mediante iteración Newton-Raphson con precisión inferior a `10⁻¹²` y calcula:

* **TIN nominal anual (UE / EE. UU.):** $\text{TIN} = 12 \cdot r_m$
* **TAE efectiva (sin gastos):** $\text{TAE} = (1 + r_m)^{12} - 1$
* **TAE real con comisiones iniciales:** Sustituye $P$ por el capital neto recibido $P_{\text{neto}} = P - \text{Comisión}$ para reflejar el coste financiero total.

### Ejemplo Práctico de Préstamo: 20.000 € a 410 €/mes en 60 Meses

Supón una oferta bancaria o de concesionario de **20.000 €** a devolver en **60 cuotas de 410,00 €**:

* **Total devuelto:** `410 × 60 = 24.600,00 €` (**`4.600,00 €`** de intereses totales, equivalentes al `23,0 %` del capital).
* **TIN nominal implícito:** **`8,47 %`** (`0,706 %` mensual).
* **TAE efectiva sin comisiones:** **`8,80 %`**.
* **Con 500 € de comisión de apertura:** El neto financiado baja a `19.500 €` y la **TAE real sube al `9,98 %`** (`+118` puntos básicos adicionales).

Para auditar el cuadro completo mes a mes o comparar ofertas de vehículos y refinanciación, utiliza también nuestra [Calculadora de TAE](/es/calculadoras/calculadora-tae), la [Calculadora de Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto) y la [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion).

---

## 2. Ecuaciones de la Rentabilidad Requerida en Ahorro e Inversión

Cuando el objetivo es hacer crecer un patrimonio hasta un valor futuro ($VF$) en $t$ años:

* **Inversión única sin aportaciones ($PMT = 0$):**
  $$\text{TAE} = \left(\frac{VF}{VP}\right)^{\frac{1}{t}} - 1, \qquad \text{TIN}_m = m \cdot \left[(1 + \text{TAE})^{\frac{1}{m}} - 1\right]$$
* **Plan con aportaciones mensuales ($PMT > 0$):** Resuelve numéricamente $r_m$ en:
  $$VF = VP(1 + r_m)^{12t} + PMT \cdot \frac{(1 + r_m)^{12t} - 1}{r_m}$$
* **Ajuste por inflación (Fisher) e impuestos (IRPF del ahorro):**
  $$r_{\text{nom, Fisher}} = (1 + \text{TAE})(1 + \pi) - 1, \qquad r_{\text{bruto}} = \frac{\text{TAE}}{1 - \tau}$$

### Ejemplo Paso a Paso: De 15.000 € a 40.000 € en 12 Años (y Plan con Aportaciones)

1. **Pago único (15.000 € → 40.000 € en 12 años):**
   * Ganancia acumulada: **`25.000,00 €`** (factor multiplicador `×2,67`).
   * **TAE requerida:** **`8,52 %`** (equivalente a un **`8,20 % TIN`** con liquidación mensual).
   * **Frente a interés simple:** Sin reinversión exigiría un **`13,89 %` anual** (el interés compuesto ahorra `5,37` puntos porcentuales).
   * **Con `2,50 %` de inflación anual:** La rentabilidad nominal requerida asciende a **`11,23 %`**.
   * **Con `19 %` de retención IRPF anual:** Necesitarías **`10,51 %` bruto** para conservar `8,52 %` netos.
2. **Con aportación mensual (10.000 € + 250 €/mes → 100.000 € en 15 años):**
   * Aportaciones propias acumuladas: **`55.000 €`**; intereses necesarios: **`45.000 €`**.
   * **TAE requerida:** solo **`6,46 %`** (`6,27 % TIN` mensual).

### Tabla de Referencia: TAE Requerida según Multiplicador y Plazo

| Multiplicador | 5 Años | 10 Años | 15 Años | 20 Años | 30 Años |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **×1,5 (+50 %)** | 8,45 % | 4,14 % | 2,74 % | 2,05 % | 1,36 % |
| **×2,0 (Duplicar)** | 14,87 % | 7,18 % | 4,73 % | 3,53 % | 2,34 % |
| **×3,0 (Triplicar)** | 24,57 % | 11,61 % | 7,60 % | 5,65 % | 3,73 % |
| **×5,0 (Quintuplicar)** | 37,97 % | 17,46 % | 11,33 % | 8,38 % | 5,51 % |

Proyecta escenarios futuros completos con nuestra [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), la [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro) y la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones).

---

## 3. Conversión TIN ↔ TAE y Trampa de Microcréditos con Comisión Fija

Cuanto mayor es la frecuencia de liquidación $m$, mayor es la brecha entre el tipo nominal anunciado y la TAE real:

* **Tarjeta de crédito al `20,00 %` TIN diario (`m = 365`):** Equivale a una **TAE real del `22,13 %`** (`+213` puntos básicos).
* **Microcrédito de `500 €` con `75 €` de comisión a `14` días:** Representa un `15,00 %` por período durante `26,07` ciclos anuales (`365/14`), revelando un **TIN anualizado del `391,07 %`** y una **TAE efectiva compuesta del `3.723,66 %`** si se renueva todo el año.

Si gestionas deuda cara en tarjetas, revisa el coste mínimo en la [Calculadora de Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito) o evalúa agrupar saldos con la [Calculadora de Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda).

---

## Calculadoras Financieras Relacionadas

- **Intereses y Ahorro:** [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) · [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto) · [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple) · [Cuenta de Alto Rendimiento (HYSA)](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento) · [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) · [Calculadora de CD](/es/calculadoras/calculadora-de-cd) · [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos)
- **Préstamos y Deuda:** [Calculadora de TAE](/es/calculadoras/calculadora-tae) · [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) · [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) · [Calculadora de Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto) · [Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales) · [Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda) · [Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito)
- **Hipotecas e Inversión:** [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas) · [Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca) · [Pago Anticipado de Hipoteca](/es/calculadoras/calculadora-pago-hipoteca) · [Hipoteca Canadiense](/es/calculadoras/calculadora-de-hipotecas-canadiense) · [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) · [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro) · [Calculadora TIR](/es/calculadoras/calculadora-tir) · [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion)
