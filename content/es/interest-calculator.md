---
title: "Calculadora de Interés"
metaTitle: "Calculadora de Interés 2026 — Simple y Compuesto"
description: "Calcula interés simple, compuesto y continuo con aportes mensuales o anuales, días Act/365 o 30/360, TAE efectiva, impuestos, inflación y exportación CSV."
metaDescription: "Calculadora de interés 2026: simula interés simple, compuesto y continuo con aportes periódicos, TAE efectiva, impuestos, inflación y matriz de 7 modos."
metaKeywords: "calculadora de interés 2026, interés compuesto, interés simple, capitalización continua, calcular TAE TEA, tasa nominal TIN, regla del 72, base 30/360"
faqs:
  - question: "¿Cuál es la diferencia fundamental entre el interés simple y el interés compuesto?"
    answer: "El interés simple se calcula únicamente sobre el capital depositado durante todo el plazo, generando crecimiento lineal. El interés compuesto incorpora periódicamente los intereses devengados al capital principal para producir nuevos intereses de forma exponencial. En 15.000 € al 6 % durante 8 años, el interés simple logra 22.200,00 € frente a 24.212,14 € con capitalización mensual (+2.012,14 € adicionales)."
  - question: "¿En qué se diferencian el TIN (tasa nominal) y la TAE o TEA (tasa efectiva)?"
    answer: "El Tipo de Interés Nominal (TIN) es el porcentaje anual pactado antes de incorporar el efecto de las capitalizaciones intermedias. La Tasa Anual Equivalente (TAE o TEA) mide el rendimiento real al cabo de un año completo tras aplicar la frecuencia de liquidación: un 6,00 % TIN mensual equivale a una TAE efectiva del 6,1678 %."
  - question: "¿Cuánto influye cambiar de capitalización anual a mensual, diaria o continua?"
    answer: "El mayor salto se produce al pasar de simple a anual y de anual a mensual. En 15.000 € al 6 % durante 8 años, pasar de anual (23.907,72 €) a mensual (24.212,14 €) suma 304,42 €, mientras que pasar de diaria (24.240,16 €) a continua (24.241,12 €) añade apenas 0,96 € por convergencia matemática."
  - question: "¿Qué es la capitalización continua y cuándo se emplea?"
    answer: "La capitalización continua representa el techo matemático del interés compuesto cuando la frecuencia tiende a infinito (A = P × e^(r×t)). Se utiliza en finanzas cuantitativas, valoración de derivados, curva de tipos cupón cero y cálculo actuarial."
  - question: "¿Cómo funcionan las bases de conteo de días Act/365 y 30/360?"
    answer: "La convención Act/365 divide los días reales de calendario entre 365 (habitual en cuentas de ahorro y Letras del Tesoro), mientras que la base comercial 30/360 considera cada mes de 30 días y el año de 360 días (frecuente en descuentos comerciales y banca europea). Selecciona 'Días' en la calculadora para alternar entre ambas al instante."
  - question: "¿Puedo incluir aportes mensuales o anuales e impuestos en la calculadora?"
    answer: "Sí. El bloque de Aportes Periódicos Opcionales permite añadir ingresos mensuales y/o anuales al inicio o final de cada periodo, mientras que el bloque de Impuestos e Inflación descuenta la retención anual sobre intereses y muestra el saldo real ajustado por inflación junto con la tabla exportable a CSV."
  - question: "¿Cómo afecta la inflación al rendimiento real de mis intereses?"
    answer: "La inflación reduce el poder adquisitivo futuro. Aplicando la ecuación de Fisher — r_real = ((1 + TAE_neta) / (1 + inflación)) - 1 — una TAE del 6,1678 % con 2,50 % de inflación equivale a una rentabilidad real anual del 3,58 %."
  - question: "¿Qué precisión tiene la Regla del 72 frente al tiempo exacto de duplicación?"
    answer: "Dividir 72 entre el porcentaje anual estima los años necesarios para doblar un capital compuesto (al 6 %, 72 / 6 = 12,00 años frente al valor logarítmico exacto de 11,90 años en capitalización anual o 11,58 años en mensual). Nuestra calculadora muestra en directo el tiempo exacto, la Regla del 72 y la Regla del 69,3."
---

El interés representa el precio del dinero en el tiempo: constituye la remuneración del ahorrador o inversor y el coste financiero asumido al solicitar un préstamo o financiar compras a crédito. Medir con precisión el efecto de la **frecuencia de capitalización, los aportes periódicos, la retención fiscal y la inflación** resulta esencial para comparar depósitos, bonos, cuentas remuneradas y créditos sin caer en tasas comerciales engañosas.

Nuestra **Calculadora de Interés 2026** calcula simultáneamente los **siete regímenes matemáticos** (`Simple`, `Anual`, `Semestral`, `Trimestral`, `Mensual`, `Diaria` y `Continua`), admite plazos en **años, meses o días (`Act/365` y `30/360`)**, integra **aportaciones mensuales o anuales**, aplica **impuestos e inflación real (Fisher)** y genera tablas anuales o mensuales descargables en CSV.

## Fórmulas fundamentales: interés simple, compuesto, continuo y tasa real

Con capital inicial $P$, tasa nominal anual $r$ (decimal), plazo $t$ en años y $n \in \{1, 2, 4, 12, 365\}$ capitalizaciones anuales:

```text
Interés Simple:          A = P × (1 + r × t)                  I = P × r × t
Compuesto Discreto:      A = P × (1 + r / n)^(n × t)          TAE = (1 + r / n)^n - 1
Capitalización Continua: A = P × e^(r × t)                    TAE = e^r - 1
Rentabilidad Real:       r_real = ((1 + TAE_neta) / (1 + π)) - 1
```

Puedes profundizar en casos especializados con nuestra [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple) y [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento).

## Ejemplo práctico paso a paso: 15.000 € al 6,00 % durante 8 años

Supongamos una inversión de **15.000 €** a un tipo nominal del **6,00 %** ($r = 0,06$) durante **8 años** ($t = 8$) con `2,50 %` de inflación anual:

1. **Régimen de interés simple:** `I = 15.000 × 0,06 × 8 = 7.200,00 €` → **Saldo final `22.200,00 €`**.
2. **Interés compuesto mensual (`n = 12`, `96` meses):**
   - Tasa periódica mensual: `0,06 / 12 = 0,005` (`0,50 %`).
   - Saldo final: `15.000 × (1,005)^96 =` **`24.212,14 €`** (`9.212,14 €` de intereses — **`+2.012,14 €`** extra frente al interés simple sin aportar un euro adicional).
3. **TAE efectiva y rendimiento real (Fisher):**
   - `TAE = (1,005)^12 - 1 =` **`6,1678 %`**.
   - Con inflación del `2,50 %`: `r_real = (1,061678 / 1,025) - 1 =` **`+3,58 %`** anual real.

## Matriz comparativa de los 7 modos (15.000 €, 6,00 %, 8 años)

| Frecuencia | Períodos (`n`) | TAE Efectiva | Interés Total | Saldo Final | Extra vs. Simple |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Simple** | — | 6,0000 % | 7.200,00 € | 22.200,00 € | 0,00 € |
| **Anual** | 1 | 6,0000 % | 8.907,72 € | 23.907,72 € | +1.707,72 € |
| **Semestral** | 2 | 6,0900 % | 9.070,60 € | 24.070,60 € | +1.870,60 € |
| **Trimestral** | 4 | 6,1364 % | 9.154,86 € | 24.154,86 € | +1.954,86 € |
| **Mensual** | 12 | 6,1678 % | 9.212,14 € | 24.212,14 € | +2.012,14 € |
| **Diaria** | 365 | 6,1831 % | 9.240,16 € | 24.240,16 € | +2.040,16 € |
| **Continua** | $\infty$ | 6,1837 % | 9.241,12 € | 24.241,12 € | +2.041,12 € |

Pasar de capitalización anual a mensual añade **304,42 €**, mientras que saltar de diaria a continua agrega apenas **0,96 €**. El plazo y el tipo de interés pesan mucho más que diferencias técnicas entre liquidación diaria y continua.

## Regla del 72, deudas rotativas y errores frecuentes

- **Evalúa ofertas por su TAE / CAT y no solo por el TIN:** Los bancos anuncian la TAE en depósitos pero destacan el TIN en créditos; comprueba el coste real en nuestra [Calculadora TAE](/es/calculadoras/calculadora-tae).
- **Cuidado con la capitalización diaria en tarjetas de crédito:** Un `24 %` nominal diario equivale a un **`27,11 %` TAE efectivo** si financias el saldo mes a mes (ver [Calculadora de Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito)).
- **Incluye impuestos e inflación:** En España los intereses tributan entre el `19 %` y el `28 %` en la base del ahorro. Introduce tu retención y la inflación estimada (o revisa la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion)) para ver tu poder adquisitivo real.

## Calculadoras financieras relacionadas

- **Intereses y Ahorro:** [Calculadora de Cuenta de Alto Rendimiento (HYSA)](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento) · [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto) · [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple) · [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) · [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) · [Calculadora de CD](/es/calculadoras/calculadora-de-cd) · [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos)
- **Inversión y Valor del Dinero:** [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) · [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos) · [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro) · [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente) · [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) · [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion)
- **Préstamos, TAE y Presupuesto:** [Calculadora TAE](/es/calculadoras/calculadora-tae) · [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) · [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) · [Calculadora de Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto) · [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas) · [Calculadora de Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito) · [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto)
