---
title: "Calculadora de Fuente de Alimentación (PSU)"
description: "Calcula la potencia de fuente de poder (PSU) para RTX 5090/5080, RX 9070 XT y Ryzen 9000 con picos ATX 3.1, curva 80 PLUS, cargas CC/LED, motores y autonomía UPS."
metaTitle: "Calculadora de Fuente de Poder (PSU) — PC ATX 3.1 y W"
metaDescription: "Calculadora gratuita de fuente de poder (PSU) para RTX 5090/5080, RX 9070 XT y Ryzen 9000. Calcula vatios ATX 3.1, eficiencia 80 PLUS, cargas CC/LED y UPS."
metaKeywords: "calculadora de fuente de alimentación, calculadora de fuente de poder, calculadora psu, calculadora vatios pc, fuente atx 3.1, rtx 5090 psu, rtx 5080 psu, calculadora ups va"
features:
  - "Catálogo PC 2026 con GPU NVIDIA RTX 50/40/30, AMD RX 9000/7000, Ryzen 9000/7000 e Intel Core Ultra 200S/14ª Gen usando potencia pico real (PPT/PL2)"
  - "Modelado de picos transitorios ATX 3.1 / PCIe 5.1, detección de cable nativo 12V-2x6, corriente del riel +12V y ajuste a potencias comerciales (450W–1600W)"
  - "Curva interactiva de eficiencia 80 PLUS (White a Titanium) mostrando el punto exacto de operación frente a la zona óptima del 40%–70%"
  - "Dimensionado CC/CA individual y de múltiples cargas con conversión buck/boost en voltajes mixtos y multiplicadores de arranque"
  - "Calculador dedicado para tiras LED (5V/12V/24V con alerta de caída de tensión) y corriente de arranque (inrush) de motores y bombas"
  - "Dimensionado de UPS en VA y cálculo de autonomía de baterías AGM / LiFePO4 / Li-Ion con capacidad Ah requerida"
useCases:
  - "Constructores de PC gamer y estaciones de trabajo eligiendo fuentes ATX 3.1 para RTX 5090, RTX 5080, RX 9070 XT o configuraciones dual-GPU"
  - "Administradores de servidores calculando redundancia N+1 / 2N, disipación térmica (BTU/h) y respaldo UPS"
  - "Ingenieros electrónicos y makers dimensionando fuentes de 5V, 12V, 24V y 48V para tiras LED, motores, Raspberry Pi y cámaras CCTV"
  - "Técnicos de infraestructura estimando capacidad UPS en VA y bancos de baterías LiFePO4 o AGM"
howToSteps:
  - "Selecciona el modo: PC y Workstation, Carga CC/CA, Múltiples Cargas, LED y Motor, o UPS y Batería."
  - "En modo PC, elige tu GPU, CPU, perfil de overclock, placa base, RAM, SSD NVMe/SATA, refrigeración y ventiladores, o aplica un perfil 2026."
  - "Ajusta el margen de seguridad (25%–30% recomendado) y el nivel de eficiencia 80 PLUS."
  - "Revisa la PSU comercial recomendada, el estándar ATX 3.1 / cable 12V-2x6, la corriente del riel +12V y la curva 80 PLUS."
  - "Copia la ficha técnica, comparte el enlace de tu configuración o imprime el resumen en PDF."
faqs:
  - question: "¿Cómo calculo qué fuente de poder (PSU) necesito para mi PC gamer?"
    answer: "Suma la potencia pico real del CPU (PPT/PL2, no solo el TDP base), el TGP de la GPU y unos 90W–150W para placa base, RAM, unidades NVMe, refrigeración líquida y ventiladores. Multiplica por 1.25–1.35 (25%–35% de margen) y sube al siguiente nivel comercial (750W, 850W, 1000W o 1200W)."
  - question: "¿Qué fuente necesito para una RTX 5090, RTX 5080 o RX 9070 XT?"
    answer: "Para una RTX 5090 (575W TGP y picos cercanos a 900W) junto a un Ryzen 9 o Core Ultra 9, se recomienda una fuente ATX 3.1 de 1200W–1600W (1000W es el mínimo absoluto). Una RTX 5080 (360W) funciona idealmente con 850W–1000W ATX 3.1 y una AMD RX 9070 XT (304W) con 750W–850W."
  - question: "¿Por qué es clave el estándar ATX 3.1 con conector 12V-2x6?"
    answer: "Las fuentes ATX 3.1 soportan excursiones transitorias de hasta el 200% de su potencia nominal durante 100 µs sin disparar la protección OCP. El conector 12V-2x6 mejora al antiguo 12VHPWR con pines de detección más cortos para entregar hasta 600W con mayor seguridad térmica."
  - question: "¿Cuál es la zona óptima 80 PLUS y gasta más luz una fuente sobredimensionada?"
    answer: "La eficiencia máxima y el menor ruido del ventilador ocurren entre el 40% y el 70% de carga nominal. Una fuente más grande no consume más energía de lo que piden los componentes; solo pierde algo de eficiencia en reposo muy bajo (<10% de carga)."
  - question: "¿Por qué importa tanto el amperaje del riel +12V?"
    answer: "Más del 90% del consumo de un PC moderno (CPU, GPU, bomba AIO y ventiladores) proviene del riel +12V (I = P / 12V). Una fuente de calidad entrega casi el 100% de sus vatios en el riel +12V."
  - question: "¿Cómo dimensiono una fuente para tiras LED de 12V/24V o motores CC?"
    answer: "Para tiras LED multiplica longitud (m) por W/m y añade un 25% de margen (inyecta corriente en ambos extremos si superas 5m en 12V o 10m en 24V). Para motores CC considera picos de arranque de 3× a 6× la corriente nominal."
  - question: "¿Cómo convierto vatios a VA para un UPS y calculo la autonomía de batería?"
    answer: "Divide la carga con margen entre el factor de potencia del UPS (0.7–0.9): VA = W / PF. La autonomía en horas es (V × Ah × DoD × Eficiencia Inversor) / Carga W, usando 50% de DoD para AGM y 85% para LiFePO4."
  - question: "¿Puedo alimentar dispositivos de 5V y 12V desde una misma fuente de 12V?"
    answer: "Sí, usando un convertidor reductor DC-DC (buck) de ~90% de eficiencia. Nunca conectes equipos de 5V directo a 12V. En el bus de 12V el consumo real será P_5V / (12V × 0.90) amperios."
---

# Guía de Dimensionado de Fuente de Alimentación (PSU): PC ATX 3.1, 80 PLUS, CC y UPS

Dimensionar correctamente una fuente de alimentación (PSU) evita reinicios por protección de sobrecorriente (OCP), reduce la temperatura interna del equipo y coloca el sistema en su rango óptimo de eficiencia eléctrica.

## 1. Potencia Real en PC Modernos: Boost PPT/PL2 y Picos ATX 3.1

Los procesadores modernos superan ampliamente su TDP base durante cargas sostenidas (`230W` PPT en un Ryzen 9 9950X o `250W` MTP en un Core Ultra 9 285K), mientras que las GPU actuales generan picos transitorios breves de hasta `1.6×–2.0×` su TGP nominal.

```mermaid
xychart-beta
    title "GPU 2026: TGP Sostenido vs. Pico Transitorio (Vatios)"
    x-axis ["RTX 5070", "RX 9070 XT", "RTX 5080", "RTX 4090", "RTX 5090"]
    y-axis "Potencia (W)" 0 --> 1000
    bar [250, 304, 360, 450, 575]
    line [438, 608, 666, 743, 903]
```

Elegir una fuente **ATX 3.1 / PCIe 5.1** con margen del **25%–35%** garantiza tolerancia ante excursiones del `200%` (100 µs) y entrega estable mediante cable nativo **12V-2x6**.

## 2. Conversión CA a CC, Eficiencia 80 PLUS y Calor Disipado

$$P_{\text{pared CA}} = \frac{P_{\text{carga CC}}}{\eta}, \qquad P_{\text{calor}} = P_{\text{pared CA}} - P_{\text{carga CC}}$$

```mermaid
flowchart LR
    A["Toma CA Pared<br/>667 W"] --> B{"PSU 80 PLUS Gold<br/>90% Eficiencia"}
    B --> C["Calor Disipado<br/>67 W (229 BTU/h)"]
    B --> D["Salida CC Limpia<br/>600 W (+12V / +5V)"]
    D --> E(("Hardware PC<br/>CPU + GPU"))
    style B fill:#518231,stroke:#365314,color:#fff
    style C fill:#ef4444,stroke:#991b1b,color:#fff
```

## 3. Cargas CC, Tiras LED, Motores y Autonomía UPS

- **Buses CC mixtos:** Cuando alimentas cargas de `5V` desde un bus de `12V` con regulador buck ($\eta \approx 90\%$), calcula la corriente real como $I_{\text{bus}} = P_{\text{5V}} / (12 \times 0.90)$.
- **Tiras LED y Motores:** Aplica `25%` de margen en tiras LED (con inyección doble en tiradas mayores a `5 m` en `12V`) y contempla picos de arranque de `3×–6×` en motores inductivos.
- **UPS y Baterías:** Calcula los Voltio-Amperios con $\text{VA} = W / \text{PF}$ y la autonomía real respetando la profundidad de descarga (DoD) segura: `50%` en AGM/plomo-ácido y `85%` en LiFePO4.
