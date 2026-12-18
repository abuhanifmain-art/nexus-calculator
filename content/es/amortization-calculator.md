---
title: "Calculadora de Amortización"
description: "Genera el cuadro de amortización anual y mensual de tu préstamo con pagos extra mensuales, anuales o únicos, sistema francés o alemán y exportación CSV."
metaTitle: "Calculadora de Amortización — Tabla y Pagos Extra"
metaDescription: "Genera tu cuadro de amortización mensual y anual con pagos extra, sistema francés o alemán, punto de inflexión, ahorro de intereses y exportación CSV."
metaKeywords: "calculadora de amortización, cuadro de amortización, pagos anticipados préstamo, sistema francés vs alemán, tabla de amortización csv, ahorro intereses hipoteca"
faqs:
  - question: "¿Por qué al principio del préstamo pago tantos intereses y tan poco capital?"
    answer: "En el sistema de amortización francés, los intereses de cada mes se calculan sobre el saldo vivo pendiente. Al inicio la deuda es máxima, por lo que los intereses absorben gran parte de la cuota; conforme baja el saldo, la parte de capital crece mes a mes."
  - question: "¿Qué diferencia hay entre el sistema de amortización francés y el sistema alemán?"
    answer: "El sistema francés mantiene una cuota total fija durante todo el plazo, mientras que el sistema alemán amortiza la misma cantidad de capital cada mes con intereses decrecientes, generando cuotas iniciales más altas pero un menor costo total de intereses. Puedes alternar ambos sistemas en la sección Avanzado."
  - question: "¿Qué conviene más al hacer un abono extraordinario: reducir cuota o reducir plazo?"
    answer: "Reducir el plazo genera un ahorro de intereses muy superior porque elimina cuotas futuras completas y acorta el tiempo durante el cual se devengan intereses. Nuestra calculadora muestra el ahorro exacto en dinero y meses al aportar pagos extra mensuales, anuales o únicos."
  - question: "¿Cuándo es más rentable realizar amortizaciones anticipadas?"
    answer: "Durante el primer tercio de la vida del préstamo. Reducir el capital vivo en los primeros años evita que ese saldo genere intereses compuestos durante el resto del contrato."
  - question: "¿Qué es el punto de inflexión en un cuadro de amortización?"
    answer: "Es el mes exacto a partir del cual la porción de tu cuota destinada a amortizar capital supera por primera vez al importe de intereses. Nuestra herramienta marca automáticamente el mes del punto de inflexión y el hito del 50 % de capital pagado."
  - question: "¿Cómo funciona el pago quincenal acelerado?"
    answer: "Pagar la mitad de la cuota mensual cada dos semanas equivale a 26 medios pagos al año (13 mensualidades completas en vez de 12). Esa cuota adicional anual amortiza capital directo y recorta varios años en préstamos largos."
  - question: "¿Puedo generar un cuadro de amortización para un préstamo al 0 % de interés?"
    answer: "Sí. Al ingresar 0 % en la tasa de interés, el motor divide el capital exacto entre los meses del plazo con 0 en intereses y genera la tabla completa descargable."
  - question: "¿Cómo exporto mi tabla de amortización a Excel o Google Sheets?"
    answer: "Pulsa el botón 'Exportar CSV' sobre la tabla para descargar el archivo con cada mes, fecha, saldo inicial, cuota, capital, intereses, pago extra y saldo final listo para abrir en Excel."
---

La amortización financiera determina cómo se extingue el capital de una hipoteca, préstamo automotriz o crédito personal a través de cuotas periódicas. Nuestra **Calculadora de Amortización** genera al instante tu **cuadro anual y mensual exportable a CSV**, calcula el impacto de **pagos extra (mensuales, anuales y pago único)**, compara el **sistema francés** frente al **sistema alemán** y detecta tu **punto de inflexión** y ahorro real de intereses.

## Ecuaciones del Sistema Francés (Cuota Constante)

$$C = P_0 \times \frac{i(1 + i)^n}{(1 + i)^n - 1}, \qquad I_k = S_{k-1} \cdot i, \qquad A_k = C - I_k, \qquad S_k = S_{k-1} - A_k - E_k$$

*   **$P_0$**: Capital inicial prestado; **$i$**: tasa efectiva mensual ($\text{TIN} / 1200$); **$n$**: total de cuotas; **$E_k$**: abono extra a capital en el mes $k$.

## Evolución de Hitos ($100.000 € al 4,80 % en 120 meses)

| Período | Cuota ($C$) | Interés ($I_k$) | Capital ($A_k$) | Saldo Vivo ($S_k$) |
| :--- | :--- | :--- | :--- | :--- |
| **Mes 1** | 1.050,91 € | 400,00 € | 650,91 € | 99.349,09 € |
| **Mes 12** | 1.050,91 € | 370,78 € | 680,13 € | 92.014,68 € |
| **Mes 36** | 1.050,91 € | 302,39 € | 748,52 € | 74.848,94 € |
| **Mes 60** | 1.050,91 € | 227,13 € | 823,78 € | 55.959,25 € |
| **Mes 96** | 1.050,91 € | 99,82 € | 951,09 € | 24.003,57 € |
| **Mes 120** | 1.050,91 € | 4,19 € | 1.046,72 € | 0,00 € |

## Calculadoras Financieras Relacionadas

Complementa tu planificación con la [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), la [Calculadora de Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto) o la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos).
