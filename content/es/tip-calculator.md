---
title: "Calculadora de Propinas"
metaTitle: "Calculadora de Propinas 2026 — Cuenta y Reparto"
description: "Calcule propinas antes o después de impuestos, divida cuentas iguales o por consumo individual, aplique descuentos y redondee al instante."
metaDescription: "Calcule propinas 2026 antes o después de impuestos (10%, 15%, 20%), divida cuentas iguales o por consumo individual y exporte el resumen al instante."
metaKeywords: "calculadora de propinas 2026, dividir cuenta restaurante, propina antes de impuestos, dividir cuenta por persona, porcentaje propina"
faqs:
  - question: "¿La propina debe calcularse sobre el subtotal antes de impuestos o sobre el total con IVA?"
    answer: "Según las normas internacionales de etiqueta, la propina debe calcularse sobre el subtotal antes de impuestos (base imponible) para no pagar gratificación sobre impuestos estatales. Nuestra calculadora permite alternar entre antes y después de impuestos, y descuenta automáticamente el IVA incluido cuando está activo."
  - question: "¿Cómo divido una cuenta de forma justa cuando cada persona pidió platos distintos?"
    answer: "Cambie a la pestaña de División por Consumo Individual, introduzca el importe de cada comensal y cualquier entrante o botella compartida. El motor reparte impuestos, descuentos y propina proporcionalmente y ajusta los céntimos con el método del resto mayor para cuadrar al céntimo."
  - question: "¿Cómo se calcula la propina si utilizo un cupón de descuento o una promoción 2x1?"
    answer: "La buena práctica en hostelería recomienda calcular el porcentaje de propina sobre el precio original de la carta antes de aplicar el cupón, mientras el impuesto se aplica sobre el neto descontado. Puede alternar entre propina previa o posterior al descuento en Ajustes Avanzados."
  - question: "¿Debo dejar propina si el ticket ya incluye cargo por servicio (service charge)?"
    answer: "No es necesario duplicar la gratificación si el restaurante ya añadió un 12,5 % en Reino Unido o un 18 %–20 % automático para grupos grandes. Al introducir el cargo por servicio, nuestra herramienta le avisa automáticamente si existe riesgo de doble propina."
  - question: "¿Cómo funciona el redondeo inteligente del total o por persona?"
    answer: "Al redondear el Total General o la Cuota por Persona (hacia arriba, abajo o al entero más cercano), la herramienta ajusta exclusivamente el importe de la propina, muestra el porcentaje efectivo real y mantiene la suma exacta de todos los conceptos."
  - question: "¿Cuál es el porcentaje de propina habitual en España, México, EE. UU. y Europa?"
    answer: "En España la propina es voluntaria (5 %–10 % o redondeo en mesa); en México y Latinoamérica el estándar habitual es 10 %–15 %; en EE. UU. y Canadá oscila entre 15 % y 20 % antes de impuestos; en Reino Unido 10 %–12,5 %; en Francia el 15 % viene incluido por ley; y en Japón no se deja propina."
  - question: "¿Cómo calcular mentalmente un 10 %, 15 % o 20 % de propina en segundos?"
    answer: "Desplace la coma un lugar a la izquierda para obtener el 10 % (de 60,00 € son 6,00 €). Para el 15 %, sume la mitad (6,00 + 3,00 = 9,00 €). Para el 20 %, duplique el 10 % (12,00 €)."
  - question: "¿Puedo copiar el reparto del grupo para enviarlo por WhatsApp o Bizum?"
    answer: "Sí. Pulse «Copiar Resumen del Reparto» en la tarjeta de resultados para obtener el desglose completo con subtotal, impuestos, propina, total y lo que debe cada amigo listo para pegar en WhatsApp, Bizum o Venmo."
---

## Cálculo Rápido de Propinas y Tabla de Referencia (10 %, 15 %, 18 % y 20 %)

Para calcular cualquier porcentaje mentalmente en segundos, desplace la coma decimal una posición hacia la izquierda para hallar el **10 %** (`50,00 € → 5,00 €`), sume la mitad para obtener el **15 %** (`7,50 €`) o duplique para el **20 %** (`10,00 €`).

| Subtotal Neto | Propina 10 % (Total) | Propina 15 % (Total) | Propina 18 % (Total) | Propina 20 % (Total) |
| :--- | :--- | :--- | :--- | :--- |
| **35,00 €** | 3,50 € (38,50 €) | 5,25 € (40,25 €) | 6,30 € (41,30 €) | 7,00 € (42,00 €) |
| **50,00 €** | 5,00 € (55,00 €) | 7,50 € (57,50 €) | 9,00 € (59,00 €) | 10,00 € (60,00 €) |
| **100,00 €** | 10,00 € (110,00 €) | 15,00 € (115,00 €) | 18,00 € (118,00 €) | 20,00 € (120,00 €) |
| **150,00 €** | 15,00 € (165,00 €) | 22,50 € (172,50 €) | 27,00 € (177,00 €) | 30,00 € (180,00 €) |

## Fórmula de Propina Antes de Impuestos y División por Comensal

Para evitar el error habitual de los terminales de pago (TPV) que calculan la propina sobre el total con IVA o *Sales Tax*, el motor separa primero la base neta antes de aplicar el porcentaje elegido (`p`):

$$T_{\text{Final}} = S_{\text{Neto}} \cdot (1 + t_{\text{Impuesto}}) + S_{\text{Base}} \cdot p_{\text{Propina}} + C_{\text{Servicio}} \qquad \Longrightarrow \qquad C_{\text{Persona}} = \frac{T_{\text{Final}}}{N}$$

- **Base de propina justa (`S_Base`):** Si la carta ya incluye IVA, nuestro modo *Impuesto Incluido* extrae automáticamente la base (`Total / (1 + t)`). Con cupones, el impuesto se aplica sobre el neto descontado y la propina por defecto sobre el valor original de carta.
- **División equitativa por consumo individual:** En la pestaña de reparto individual puede añadir platos compartidos; cada comensal paga su proporción exacta de IVA y propina cuadrada al céntimo.

## Ejemplo Verificado Paso a Paso: Cena de 4 Amigos con Cupón e Impuesto

Suponga una cena para **4 comensales** con consumo original de **`$160,00`**, un cupón de descuento de **`$20,00`** (subtotal neto facturado **`$140,00`**), impuesto local del **`8,5 %`** y propina del **`18 %`**:

1. **Impuesto sobre neto descontado:** `$140,00 × 0,085 = $11,90` (total antes de propina = `$151,90`).
2. **Propina sobre valor original (etiqueta estándar):** `$160,00 × 0,18 = $28,80`. *(Sobre neto descontado sería `$25,20`.)*
3. **Total de la mesa y reparto entre 4:** `$140,00 + $11,90 + $28,80 = $180,70` → **`$45,18` por persona** *(o `$177,10` / `$44,28` por persona si se calcula tras el cupón)*.

## Guía Internacional de Propinas por País

| País o Región | Restaurante de Mesa | Bares y Cafés | Regla Local Clave |
| :--- | :---: | :---: | :--- |
| **España** | `5 % – 10 %` (opcional) | Redondeo | Voluntaria; premia un servicio excelente en mesa. |
| **México y LATAM** | `10 % – 15 %` | `10 %` en mesa | Estándar social; revise si ya figura en la cuenta. |
| **EE. UU. y Canadá** | `15 % – 20 %` (`22 %+` top) | `$1 – $2` / copa | Calcular sobre el subtotal antes de *Sales Tax* / TPS-TVQ. |
| **Reino Unido** | `10 % – 12,5 %` | `0 %` en barra | Revise si ya se aplicó *Service Charge* del `12,5 %`. |
| **Francia / Alemania** | `5 % – 10 %` | Redondeo | Francia incluye `15 %` *service compris*; en Alemania se redondea al pagar. |
| **Japón / Australia** | `0 %` (AU `10 %` opc.) | `0 %` | El servicio está incluido en precios y salarios regulados. |

## Calculadoras de Impuestos, Descuentos, Divisas y Finanzas Relacionadas

- **Impuestos, Descuentos y Porcentajes:** [Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas), [Calculadora de IVA](/es/calculadoras/calculadora-iva), [Calculadora de Descuento](/es/calculadoras/calculadora-descuento), [Calculadora de Porcentajes](/es/calculadoras/calculadora-de-porcentajes), [Aumento Porcentual](/es/calculadoras/calculadora-de-aumento-porcentual), [Disminución Porcentual](/es/calculadoras/calculadora-de-disminucion-porcentual) y [Conversor de Divisas](/es/calculadoras/calculadora-de-divisas).
- **Salarios, Nómina e Impuestos Personales:** [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), [Salario por Hora a Anual](/es/calculadoras/calculadora-de-salario-por-hora-a-anual), [Salario Quincenal](/es/calculadoras/calculadora-de-salario-quincenal), [Salario Neto](/es/calculadoras/calculadora-de-salario-neto), [Horas Extras](/es/calculadoras/calculadora-de-horas-extras), [Comisiones](/es/calculadoras/calculadora-de-comisiones), [Impuesto sobre la Renta](/es/calculadoras/calculadora-de-impuestos) y [Calculadora de Margen](/es/calculadoras/calculadora-de-margen).
- **Presupuesto, Tarjetas y Ahorro Diario:** [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), [Cuenta de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), [Pago de Tarjetas](/es/calculadoras/pago-tarjetas-de-credito), [Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito), [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) y [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos).
