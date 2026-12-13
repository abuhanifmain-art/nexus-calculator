---
title: "Calculadora de Tiempo"
metaTitle: "Calculadora de Tiempo — Sumar y Restar Horas y Minutos"
description: "Suma y resta hasta 20 duraciones en días, horas, minutos y segundos, calcula el tiempo entre dos relojes (con medianoche y pausa), proyecta horas futuras y convierte a horas decimales."
metaDescription: "Suma y resta horas, minutos y segundos gratis, calcula el tiempo entre dos relojes (con medianoche y pausa), multiplica duraciones y obtén horas decimales."
metaKeywords: "calculadora de tiempo, sumar horas y minutos, restar horas y minutos, sumar y restar horas, diferencia entre dos horas, calcular tiempo transcurrido, horas decimales, sistema sexagesimal"
features:
  - "Diferencia entre dos relojes con segundos, detección automática de cruce de medianoche (+1 día), descuento opcional de pausa laboral y salida en horas decimales, minutos totales y minutos industriales"
  - "Libro multi-fila para sumar o restar de 2 a 20 duraciones en días, horas, minutos y segundos con acarreo exacto base 60 y detección de saldo negativo"
  - "Proyector Reloj ± Duración: suma o resta cualquier intervalo a una hora inicial para obtener el reloj exacto en formato 24 h, 12 h AM/PM y desplazamiento de días"
  - "Multiplicación / división de duraciones (ej. ritmo de maratón 3 h 30 min ÷ 26,2) y conversor instantáneo entre HH:MM:SS, horas decimales, minutos, segundos y minutos industriales"
useCases:
  - "Sumar y restar horas y minutos de turnos laborales, horas extras, videoclips, clases o trayectos sin errores de acarreo"
  - "Calcular la duración exacta de turnos nocturnos que cruzan la medianoche (ej. 22:40 a 06:15) descontando pausas de almuerzo"
  - "Saber exactamente a qué hora terminará un turno, vuelo o temporizador sumando días, horas y minutos a un reloj inicial"
  - "Convertir horas y minutos a horas decimales exactas para nóminas, facturación por hora y hojas de cálculo"
howToSteps:
  - "Elige uno de los 4 modos: Diferencia de Tiempo, Sumar/Restar Tiempo, Reloj ± Duración o Multiplicar / Decimal (o toca un escenario rápido)."
  - "En Diferencia de Tiempo, introduce hora de inicio, hora de fin y opcionalmente minutos de pausa: el cálculo es inmediato con ajuste automático de medianoche."
  - "En Sumar/Restar Tiempo, añade hasta 20 filas con botones individuales de Sumar (+) o Restar (−) para acumular duraciones."
  - "Usa Reloj ± Duración para proyectar una hora final o Multiplicar / Decimal para dividir duraciones y convertir horas decimales."
faqs:
  - question: "¿Por qué no se pueden sumar horas y minutos como si fueran números decimales?"
    answer: "Porque el tiempo se rige por un sistema sexagesimal (base 60 para segundos y minutos) y base 24 para horas, no base 10. Sumar 1 h 45 min más 1 h 35 min produce exactamente 3 h 20 min al acarrear 60 minutos como una hora adicional, nunca 2,80."
  - question: "¿Cómo resuelve la calculadora un intervalo que cruza la medianoche?"
    answer: "En el modo Diferencia de Tiempo, si la hora de fin es anterior a la de inicio (por ejemplo, de 22:40 a 06:15), el motor detecta automáticamente el cambio de día y suma 24 horas (86.400 segundos), devolviendo 7 horas y 35 minutos exactos (7,58 horas decimales)."
  - question: "¿Cómo convertir horas y minutos a horas decimales para nómina o facturación?"
    answer: "Divide los minutos entre 60 (y los segundos entre 3.600) y súmalo a las horas enteras: Horas decimales = h + (m / 60) + (s / 3.600). Por ejemplo, 7 h 45 min equivale exactamente a 7,75 horas decimales, jamás a 7,45."
  - question: "¿Puedo sumar o restar más de dos bloques de horas y minutos a la vez?"
    answer: "Sí. En el modo Sumar/Restar Tiempo puedes pulsar 'Añadir Fila de Tiempo' para combinar hasta 20 duraciones independientes —cada una con su propio selector de Sumar (+) o Restar (−)— y ver el total acumulado en días, horas, minutos, segundos y horas decimales."
  - question: "¿Cómo sumar o restar horas a una hora exacta del reloj?"
    answer: "Abre la pestaña Reloj ± Duración, introduce la hora de partida (por ejemplo 22:00), selecciona Sumar (+) o Restar (−) e indica los días, horas, minutos y segundos. Verás al instante la hora resultante en formato 24 h y 12 h AM/PM junto con el cambio de día (+1 Día)."
  - question: "¿Qué ocurre si al restar duraciones el resultado es negativo?"
    answer: "El motor opera en segundos totales con signo exacto, indica claramente que la diferencia es negativa (déficit o adelanto) y muestra tanto el desglose en d/h/m/s como el formato acumulado -HH:MM:SS y horas decimales con signo."
  - question: "¿Cómo dividir un tiempo total para calcular ritmos o repartir tareas?"
    answer: "En la pestaña Multiplicar / Decimal, escribe la duración (por ejemplo 3 h 30 min), elige Dividir (÷) e introduce el divisor (ej. 26,2 millas o 42,195 km) para obtener el ritmo sexagesimal exacto por unidad."
  - question: "¿Cómo calcular la duración real de un vuelo entre ciudades con distinto huso horario?"
    answer: "Convierte primero las horas locales de salida y llegada a una referencia común como UTC antes de restar. Restar directamente horas locales de dos husos distintos distorsiona la duración real según el desfase horario."
---

La aritmética temporal choca constantemente con la intuición decimal: mientras las finanzas y el Sistema Internacional operan en base 10, los relojes utilizan un **sistema sexagesimal** (60 segundos por minuto y 60 minutos por hora) combinado con ciclos de 24 horas diarias.

Nuestra **Calculadora de Tiempo** reúne **cuatro motores exactos en vivo**: **Diferencia entre Relojes** (con segundos, cruce de medianoche y descuento de pausa), **Libro Multi-Fila para Sumar y Restar Horas y Minutos** (hasta 20 duraciones), **Proyector Reloj ± Duración** (24 h y AM/PM) y **Multiplicar / Dividir Duraciones + Conversor Decimal e Industrial**.

## Ecuaciones del Cálculo Temporal Sexagesimal

Para evitar acarreos manuales propensos a fallos, toda operación proyecta cada componente a **segundos exactos** y recompone el resultado mediante división entera y módulo:

### 1. Diferencia Entre Dos Horas de Reloj (con Medianoche y Pausa)

$$S_{\text{bruto}} = \begin{cases} S_2 - S_1 & \text{si } S_2 \ge S_1 \\ (S_2 + 86\,400) - S_1 & \text{si } S_2 < S_1 \end{cases}, \qquad S_{\text{neto}} = \max(0,\; S_{\text{bruto}} - 60\,B)$$

### 2. Suma y Resta Multi-Fila de Duraciones y Conversión Decimal

$$S_{\text{total}} = \sum_{i=1}^{n} (\pm 1)_i \cdot \left(86\,400\,d_i + 3\,600\,h_i + 60\,m_i + s_i\right), \qquad H_{\text{dec}} = \frac{S_{\text{total}}}{3\,600}$$

## Ejemplos Resueltos Paso a Paso

### Ejemplo 1: Sumar Horas y Minutos con Acarreo (`1 h 45 min + 1 h 35 min`)

1. **Segundos totales:** $S_1 = 3\,600 + 2\,700 = 6\,300\text{ s}$ y $S_2 = 3\,600 + 2\,100 = 5\,700\text{ s}$.
2. **Suma exacta:** $S_{\text{total}} = 12\,000\text{ s}$.
3. **Descomposición:** $\lfloor 12\,000 / 3\,600 \rfloor = \mathbf{3\text{ horas}}$ y resto $1\,200\text{ s} = \mathbf{20\text{ minutos}}$ (`03:20:00` = **`3,33 horas decimales`**).

### Ejemplo 2: Turno Nocturno con Cruce de Medianoche y Pausa (`22:40` a `06:15`, pausa `35 min`)

1. **Cruce de medianoche:** $(375 + 1\,440) - 1\,360 = 455\text{ min}$ brutos (`7 h 35 min`).
2. **Descuento de pausa:** $455 - 35 = \mathbf{420\text{ min netos}} = \mathbf{7\text{ h } 00\text{ min}}$ (`7,00 horas decimales`).

## Tabla de Equivalencias: Minutos a Horas Decimales y Minutos Industriales

| Tiempo (`h:mm`) | Minutos | Segundos | Horas Decimales | Minutos Industriales (`IM`) |
| :--- | :--- | :--- | :--- | :--- |
| **0:06** | `6 min` | `360 s` | **`0,1000 h`** | `10,0 IM` |
| **0:15** | `15 min` | `900 s` | **`0,2500 h`** | `25,0 IM` |
| **0:30** | `30 min` | `1.800 s` | **`0,5000 h`** | `50,0 IM` |
| **0:45** | `45 min` | `2.700 s` | **`0,7500 h`** | `75,0 IM` |
| **7:45** | `465 min` | `27.900 s` | **`7,7500 h`** | `775,0 IM` |
| **24:00** | `1.440 min` | `86.400 s` | **`24,0000 h`** | `2.400,0 IM` |

## Trampas Habituales y Herramientas Complementarias

* **Nunca trates `HH:MM` como decimal:** `7 h 45 min` equivale a `7,75 h`, nunca a `7,45 h`.
* **Evita el reinicio de 24 h en hojas de cálculo:** Excel con formato `hh:mm` muestra `02:15` en lugar de `26:15`; nuestra calculadora conserva siempre las horas acumuladas reales.
* **Calculadoras relacionadas:** gestiona turnos semanales en la [Calculadora de Horas](/es/calculadoras/calculadora-de-horas), calcula días entre fechas en la [Calculadora de Fechas](/es/calculadoras/calculadora-de-fechas) o revisa ritmos en la [Calculadora de Ritmo](/es/calculadoras/calculadora-de-ritmo).
