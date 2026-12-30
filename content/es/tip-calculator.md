---
slug: tip-calculator
title: "Calculadora de Propinas (2026): Antes de Impuestos y Reparto Justo"
metaTitle: "Calculadora de Propinas 2026 — Cuenta y Reparto"
metaDescription: "Calcule propinas 2026 antes o después de impuestos (10%, 15%, 20%), divida cuentas iguales o por consumo individual y exporte el resumen al instante."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿La propina debe calcularse antes o después de impuestos?"
    answer: "La etiqueta internacional (y la ley en regiones como Quebec) recomienda calcular la propina sobre el subtotal antes de impuestos. En una cena estadounidense de 120,00 USD con 8,875 % de impuesto (10,65 USD), un 20 % pre-impuestos equivale a 24,00 USD (total 154,65 USD), frente a 26,13 USD si aplicas el 20 % sobre el total con impuesto (+2,13 USD extra)."
  - question: "¿Cómo dividir una cuenta desigual cuando cada comensal pide platos distintos?"
    answer: "Suma los platos individuales de cada persona más una parte igual de los entrantes compartidos y prorratea impuestos y propina exactamente según ese peso. En una cuenta de 112,00 USD (Alex 42, Sam 28, Jordan 18 + 24 compartidos) con 8,5 % de impuesto y 20 % de propina (143,92 USD totales), Alex paga 64,25 USD, Sam 46,26 USD y Jordan 33,41 USD al céntimo exacto."
  - question: "¿Cómo se aplica la propina cuando hay un cupón o descuento?"
    answer: "La buena práctica calcula los impuestos sobre el neto descontado, pero mantiene la propina sobre el valor íntegro antes del cupón porque el servicio recibido fue completo. En 200,00 USD con un cupón de 20,00 USD, el impuesto recae sobre 180,00 USD mientras que el 15 % de propina se calcula sobre 200,00 USD (30,00 USD)."
  - question: "¿Cuándo aparece la alerta de doble propina por cargo de servicio?"
    answer: "Muchos restaurantes añaden un 18 %–20 % automático para grupos grandes (o 12,5 % en Reino Unido) y aun así el datáfono sugiere añadir otro 15 %–25 %. Nuestra calculadora avisa automáticamente si el cargo de servicio (>= 10 %) se suma a una propina adicional (>= 10 %), evitando pagar más de un 30 % por error."
  - question: "¿Cómo funciona el desglose cuando el IVA ya está incluido en la carta europea?"
    answer: "En una cuenta europea de 100,00 EUR con 19 % de IVA incluido, la base imponible neta es 100 / 1,19 = 84,03 EUR y el IVA suma 15,97 EUR. Un 10 % sobre la base neta son 8,40 EUR, que al redondear el total hacia arriba a 109,00 EUR ajusta limpiamente la propina a 9,00 EUR (10,71 % efectivo)."
  - question: "¿Cómo redondea la calculadora sin descuadrar la suma del ticket?"
    answer: "En lugar de redondear partidas por separado, el motor ajusta únicamente la propina con el diferencial exacto para que Subtotal Neto + Impuesto + Servicio + Propina sea siempre igual al Total General. Redondear 108,40 EUR a 109,00 EUR suma +0,60 EUR directamente a la propina."
  - question: "¿Qué propina es habitual en España, EE. UU., Canadá, Reino Unido y Alemania en 2026?"
    answer: "En EE. UU. y Canadá se estila un 15 %–20 % antes de impuestos; en Reino Unido un 10 %–12,5 % (comprobando si ya hay cargo por servicio); en España y Alemania entre un 5 % y un 10 % o redondear la cuenta; en Francia el servicio ya está incluido; y en Japón no se deja propina."
  - question: "¿Cómo evita el reparto por consumo que falten o sobren céntimos?"
    answer: "El algoritmo de restos mayores asigna los céntimos residuales a los comensales con mayor fracción decimal, garantizando que la suma de transferencias (Bizum, WhatsApp o efectivo) coincida al céntimo con el total de la factura."
---

Los terminales de pago modernos suelen sugerir porcentajes del 20 % al 30 % calculados **sobre el total con impuestos** e incluso sobre cuentas que ya incluyen un **cargo automático por servicio**. Tanto si cenas en grupo con pedidos desiguales como si viajas entre países con impuestos excluidos (EE. UU., Canadá) o con IVA incluido (España, Alemania, Francia), controlar el desglose exacto evita sobrecostes y discusiones al repartir el ticket.

Nuestra **Calculadora de Propinas 2026** incluye modo de **reparto equitativo** y **reparto por consumo individual** (con entrantes compartidos), propina antes o después de impuestos, **desglose inverso de IVA incluido**, gestión de cupones, **alerta automática de doble propina**, redondeo coherente, 10 divisas y copia rápida para enviar el resumen por WhatsApp o Bizum.

## Fórmula Aditiva de Propina y Cuenta Total

Cada partida cumple estrictamente la igualdad contable para que el recibo siempre cuadre al céntimo:

$$T_{\text{total}} = B_{\text{net}} + \text{Tax} + S_{\text{charge}} + \left(B_{\text{tip}} \times \frac{p}{100}\right)$$

Donde `B_net` es el subtotal neto tras descuentos, `Tax` es el impuesto de ventas o IVA desglosado, `S_charge` es el cargo automático de servicio, `B_tip` es la base elegida para la propina (antes de impuestos por defecto) y `p` el porcentaje aplicado. Comprueba impuestos y descuentos aparte con nuestra [Calculadora de Impuesto de Ventas](/es/calculadoras/calculadora-impuesto-ventas), la [Calculadora de IVA](/es/calculadoras/calculadora-iva), la [Calculadora de Descuento](/es/calculadoras/calculadora-descuento) y la [Calculadora de Porcentajes](/es/calculadoras/calculadora-de-porcentajes).

## Escenarios Verificados de Propinas y Reparto en 2026

La siguiente tabla muestra cálculos exactos del motor sobre cinco situaciones reales de restauración:

| Escenario de Cuenta 2026 | Subtotal Neto | Impuesto / Servicio | Propina (% Efect.) | Total General | Reparto por Persona |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cena US (120 USD, 8,875 % Imp., 20 % Pre-Imp.)** | 120,00 USD | 10,65 / 0,00 USD | 24,00 USD (20,0 %) | 154,65 USD | 4 personas × **38,66 USD** (6,00 prop.) |
| **Cena US (120 USD, 20 % Post-Imp. TPV)** | 120,00 USD | 10,65 / 0,00 USD | 26,13 USD (20,0 %) | 156,78 USD | 4 personas × **39,20 USD** (+2,13 extra) |
| **Europa IVA Incl. (100 EUR, 19 %, 10 % Redondeo)** | 84,03 EUR | 15,97 / 0,00 EUR | 9,00 EUR (10,71 %) | 109,00 EUR | 2 personas × **54,50 EUR** (+0,60 red.) |
| **Alerta Doble Propina (200 USD, -20 Cupón, 18 %+15 %)** | 180,00 USD | 18,00 / 32,40 USD | 30,00 USD (15,0 %) | 260,40 USD | 5 personas × **52,08 USD** (Alerta ON) |
| **Reparto Desigual + 24 USD Comp. (8,5 %, 20 %)** | 112,00 USD | 9,52 / 0,00 USD | 22,40 USD (20,0 %) | 143,92 USD | Alex **64,25** / Sam **46,26** / Jordan **33,41** |

En el reparto por consumo individual (Alex 42 USD, Sam 28 USD, Jordan 18 USD y 24 USD de entrantes compartidos a 8 USD por cabeza), cada comensal abona exactamente su fracción proporcional de impuesto y propina: Alex (44,6 %) **64,25 USD**, Sam (32,1 %) **46,26 USD** y Jordan (23,2 %) **33,41 USD**, sumando exactamente **143,92 USD** sin descuadres.

## Viajes, Presupuesto de Ocio e Ingresos en Hostelería

Al viajar al extranjero convierte divisas antes de elegir propina con la [Calculadora de Divisas](/es/calculadoras/calculadora-de-divisas) y controla tus gastos mensuales de restauración junto a tus ahorros y tarjetas con la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), la [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), la [Calculadora de Pago Mínimo de Tarjeta de Crédito](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito), la [Calculadora de Pago de Deudas](/es/calculadoras/calculadora-pago-deudas) y la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion).

Si trabajas en hostelería o restauración y deseas anualizar tus propinas junto al sueldo base, utiliza nuestra [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), la [Calculadora de Salario por Hora a Anual](/es/calculadoras/calculadora-de-salario-por-hora-a-anual), la [Calculadora de Salario Anual a por Hora](/es/calculadoras/calculadora-de-salario-anual-a-por-hora), la [Calculadora de Salario Quincenal](/es/calculadoras/calculadora-de-salario-quincenal), la [Calculadora de Salario Neto](/es/calculadoras/calculadora-de-salario-neto), la [Calculadora de Horas Extras](/es/calculadoras/calculadora-de-horas-extras), la [Calculadora de Comisiones](/es/calculadoras/calculadora-de-comisiones) y la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos). Para análisis de márgenes de menú y costes financieros de negocio, apoya tus cuentas en la [Calculadora de Margen](/es/calculadoras/calculadora-de-margen), la [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple) y la [Calculadora Financiera](/es/calculadoras/calculadora-financiera).

## Preguntas Frecuentes

### ¿La propina debe calcularse antes o después de impuestos?

La etiqueta internacional (y la ley en regiones como Quebec) recomienda calcular la propina sobre el subtotal antes de impuestos. En una cena estadounidense de 120,00 USD con 8,875 % de impuesto (10,65 USD), un 20 % pre-impuestos equivale a 24,00 USD (total 154,65 USD), frente a 26,13 USD si aplicas el 20 % sobre el total con impuesto (+2,13 USD extra).

### ¿Cómo dividir una cuenta desigual cuando cada comensal pide platos distintos?

Suma los platos individuales de cada persona más una parte igual de los entrantes compartidos y prorratea impuestos y propina exactamente según ese peso. En una cuenta de 112,00 USD (Alex 42, Sam 28, Jordan 18 + 24 compartidos) con 8,5 % de impuesto y 20 % de propina (143,92 USD totales), Alex paga 64,25 USD, Sam 46,26 USD y Jordan 33,41 USD al céntimo exacto.

### ¿Cómo se aplica la propina cuando hay un cupón o descuento?

La buena práctica calcula los impuestos sobre el neto descontado, pero mantiene la propina sobre el valor íntegro antes del cupón porque el servicio recibido fue completo. En 200,00 USD con un cupón de 20,00 USD, el impuesto recae sobre 180,00 USD mientras que el 15 % de propina se calcula sobre 200,00 USD (30,00 USD).

### ¿Cuándo aparece la alerta de doble propina por cargo de servicio?

Muchos restaurantes añaden un 18 %–20 % automático para grupos grandes (o 12,5 % en Reino Unido) y aun así el datáfono sugiere añadir otro 15 %–25 %. Nuestra calculadora avisa automáticamente si el cargo de servicio (>= 10 %) se suma a una propina adicional (>= 10 %), evitando pagar más de un 30 % por error.

### ¿Cómo funciona el desglose cuando el IVA ya está incluido en la carta europea?

En una cuenta europea de 100,00 EUR con 19 % de IVA incluido, la base imponible neta es 100 / 1,19 = 84,03 EUR y el IVA suma 15,97 EUR. Un 10 % sobre la base neta son 8,40 EUR, que al redondear el total hacia arriba a 109,00 EUR ajusta limpiamente la propina a 9,00 EUR (10,71 % efectivo).

### ¿Cómo redondea la calculadora sin descuadrar la suma del ticket?

En lugar de redondear partidas por separado, el motor ajusta únicamente la propina con el diferencial exacto para que Subtotal Neto + Impuesto + Servicio + Propina sea siempre igual al Total General. Redondear 108,40 EUR a 109,00 EUR suma +0,60 EUR directamente a la propina.

### ¿Qué propina es habitual en España, EE. UU., Canadá, Reino Unido y Alemania en 2026?

En EE. UU. y Canadá se estila un 15 %–20 % antes de impuestos; en Reino Unido un 10 %–12,5 % (comprobando si ya hay cargo por servicio); en España y Alemania entre un 5 % y un 10 % o redondear la cuenta; en Francia el servicio ya está incluido; y en Japón no se deja propina.

### ¿Cómo evita el reparto por consumo que falten o sobren céntimos?

El algoritmo de restos mayores asigna los céntimos residuales a los comensales con mayor fracción decimal, garantizando que la suma de transferencias (Bizum, WhatsApp o efectivo) coincida al céntimo con el total de la factura.
