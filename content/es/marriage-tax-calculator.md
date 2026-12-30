---
metaTitle: "Calculadora Impuesto Matrimonio 2026: IRPF"
metaDescription: "Calcula gratis si conviene la declaración conjunta o individual en el IRPF 2026: reducción de 3.400 €, mínimo personal, hijos y simulador multi-país."
faqs:
  - question: "¿Cuándo conviene la declaración conjunta frente a la individual en el IRPF 2026 de España?"
    answer: "En España, la tributación conjunta aplica una reducción de 3,400 EUR sobre la base imponible pero mantiene un único mínimo personal de 5,550 EUR y acumula ambas rentas en una sola escala progresiva. Por ello suele compensar cuando uno de los cónyuges no trabaja o ingresa menos de 3,400 EUR netos. En una pareja con dos sueldos (45,000 EUR y 35,000 EUR con 1 hijo), la declaración individual paga 14,347.68 EUR frente a 19,278.20 EUR en conjunta —ahorrando 4,930.52 EUR al año por declarar por separado."
  - question: "¿Por qué la declaración conjunta penaliza a las parejas españolas con dos sueldos?"
    answer: "Al sumar dos salarios sobre la misma tabla progresiva del IRPF sin duplicar los tramos ni el mínimo personal de 5,550 EUR, el segundo salario salta directamente a tipos marginales elevados (42.08 por ciento marginal conjunto frente al 34.60 por ciento y 28.06 por ciento individuales en nuestro ejemplo de 45,000 EUR / 35,000 EUR). La reducción de 3,400 EUR no logra compensar ese salto de tramo."
  - question: "¿Qué provoca la penalización fiscal por matrimonio en Estados Unidos en 2026?"
    answer: "Bajo las tablas del IRS 2026, dos profesionales de ingresos altos iguales (420,000 USD cada uno, 840,000 USD totales, 24,500 USD de 401(k) cada uno, tope SALT de 10,000 USD y 5 por ciento estatal) pagan 257,818.50 USD como solteros frente a 263,734.50 USD en declaración conjunta: una penalización de 5,916.00 USD anuales (493.00 USD/mes) impulsada por el límite compartido SALT (4,290 USD) y los recargos Medicare/NIIT (1,350 USD)."
  - question: "¿Cuándo genera el matrimonio un gran bono fiscal en Estados Unidos?"
    answer: "Cuando existe fuerte asimetría salarial entre cónyuges, declarar conjuntamente (Married Filing Jointly) traslada ingresos del tramo alto a los tramos bajos desaprovechados del otro cónyuge. En una familia estadounidense de 180,000 USD y 20,000 USD (1 hijo, 12,000 USD pre-tax y 4.5 por ciento estatal), la cuota conjunta cae de 34,455.00 USD a 28,711.00 USD —un bono fiscal de 5,744.00 USD anuales."
  - question: "¿Cómo funciona el Quotient Familial y la Décote para matrimonios o PACS en Francia en 2026?"
    answer: "En Francia, casarse o firmar un PACS divide la base imponible en 2 partes fiscales: una pareja asimétrica de 65,000 EUR y 18,000 EUR ahorra exactamente 1,974.52 EUR anuales (8,740.96 EUR en conjunto frente a 10,715.48 EUR por separado). En cambio, dos rentas modestas iguales de 20,556 EUR sufren una penalización de 308.00 EUR porque dos décotes individuales (2 × 889 EUR) superan la décote conjunta de 1,470 EUR."
  - question: "¿Cuánto ahorra el Ehegattensplitting alemán del § 32a EStG en 2026?"
    answer: "El sistema alemán suma ambos ingresos gravables, divide por dos, calcula el impuesto según el § 32a EStG 2026 (mínimo exento de 12,348 EUR) y multiplica por dos. Una pareja de 95,000 EUR y 25,000 EUR reduce su impuesto de 23,401.41 EUR a 20,299.08 EUR, logrando un bono de 3,102.33 EUR al año."
  - question: "¿Cómo puedo reducir el IRPF en España si mi pareja y yo declaramos de forma individual?"
    answer: "En nuestro ejemplo español de 45,000 EUR y 35,000 EUR (donde elegir declaración individual ahorra ya 4,930.52 EUR), aportar 5,000 EUR adicionales a instrumentos deducibles antes de impuestos reduce la factura fiscal en 2,250.00 EUR extra. También conviene revisar retribución flexible y deducciones autonómicas."
  - question: "¿Es obligatorio elegir siempre la misma modalidad de declaración (conjunta o individual) cada año?"
    answer: "No. Tanto en el IRPF español como en el IRS estadounidense puedes cambiar libremente cada ejercicio fiscal entre declaración individual y conjunta según varíen vuestros ingresos, bajas laborales, excedencias o nacimiento de hijos."
---

# Calculadora de Impuesto por Matrimonio (2026): Declaración Conjunta vs. Individual (IRPF, IRS, Francia y Alemania)

Casarse puede generar un ahorro fiscal de miles de euros o, por el contrario, provocar una costosa penalización si se elige la modalidad equivocada. El resultado depende de dos factores decisivos: la **diferencia salarial entre ambos miembros de la pareja** y la **estructura legal de los tramos y mínimos familiares** en cada país. Mientras Alemania y Francia promedian la renta del hogar (beneficiando a parejas asimétricas) y Estados Unidos combina bonos y penalizaciones por el tope SALT, el IRPF español acumula ambas rentas en una sola escala progresiva, haciendo que la declaración individual sea casi siempre superior cuando ambos cónyuges trabajan.

Esta Calculadora de Impuesto por Matrimonio 2026 modela cuatro sistemas fiscales oficiales en un solo motor puro de TypeScript: **España IRPF 2026** (Individual vs. Conjunta con reducción de 3,400 EUR, mínimo personal de 5,550 EUR, gastos deducibles de 2,000 EUR e hijos), **EE. UU. IRS 2026** (Single, MFJ y MFS, tope SALT, Medicare/NIIT y estatal), **Francia Barème 2026** (Quotient Familial, Décote y tasa PAS individualizada) y **Alemania § 32a EStG 2026** (Ehegattensplitting y simulador de clases fiscales IV/IV, III/V y IV+Faktor). Complementa tu análisis con la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos) y la [Calculadora de Salario Neto](/es/calculadoras/calculadora-de-salario-neto).

## Ecuación del Bono o Penalización Fiscal por Matrimonio

En cualquier país, la diferencia fiscal anual del matrimonio equivale al impuesto en declaración conjunta menos la suma de lo que ambos miembros pagarían como contribuyentes solteros o individuales:

$$\Delta T_{\text{marriage}} = T_{\text{joint}}(Y_1 + Y_2) - \bigl(T_{\text{single}}(Y_1) + T_{\text{single}}(Y_2)\bigr)$$

Aquí, **T_joint** representa la cuota tributaria conjunta del hogar y **T_single(Y_1) + T_single(Y_2)** la suma de cuotas individuales. Si **Delta T_marriage < 0**, existe un **Bono Matrimonial** (conviene declarar en conjunto); si **Delta T_marriage > 0**, existe una **Penalización Conjunta** (en España, conviene elegir de inmediato **Declaración Individual**). Para calcular con precisión tus salarios brutos anuales antes de simular el IRPF, apóyate en la [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), la [Calculadora de Salario Quincenal](/es/calculadoras/calculadora-de-salario-quincenal), la [Calculadora de Salario por Hora a Anual](/es/calculadoras/calculadora-de-salario-por-hora-a-anual) y la [Calculadora de Salario Anual a por Hora](/es/calculadoras/calculadora-de-salario-anual-a-por-hora).

## Ejemplos Verificados 2026 en España, EE. UU., Francia y Alemania

La tabla reúne resultados auditados directamente por nuestro motor fiscal 2026 en los seis perfiles familiares de referencia:

| Perfil Auditado 2026 | Pareja 1 / Pareja 2 | Impuesto Individual | Impuesto Conjunto | Impuesto Separado | Impacto (`Conj. - Indiv.`) | Recomendación y Factor Clave |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- |
| **España IRPF Dos Sueldos** (1.5k ded. c/u, 1 hijo, SS incl.) | 45k / 35k EUR | **14,347.68 EUR** | 19,278.20 EUR | **14,347.68 EUR** | **+4,930.52 EUR Penal.** (+411/m) | **Individual** ahorra **4,930.52 EUR** |
| **EE. UU. Pareja Alta Igual** (24.5k 401k c/u, SALT 10k, 5% est.) | 420k / 420k USD | 257,818.50 USD | 263,734.50 USD | 263,734.50 USD | **+5,916.00 USD Penal.** (+493/m) | **MFJ** · Tope SALT (**4,290**) + NIIT (**1,350**) |
| **EE. UU. Un Sueldo Principal** (12k 401k, 1 hijo, 4.5% est.) | 180k / 20k USD | 34,455.00 USD | **28,711.00 USD** | 34,950.00 USD | **-5,744.00 USD Bono** (-479/m) | **MFJ** supera a MFS en **6,239.00 USD** |
| **Francia Pareja Asimétrica** (0 hijos, 10% abattement) | 65k / 18k EUR | 10,715.48 EUR | **8,740.96 EUR** | 10,715.48 EUR | **-1,974.52 EUR Bono** (-165/m) | **Conjunta** · PAS **14.94% / 0.00%** |
| **Francia Décote Modesta** (Salarios iguales, 0 hijos) | 20,556 / 20,556 EUR | **459.94 EUR** | 767.94 EUR | **459.94 EUR** | **+308.00 EUR Penal.** (+26/m) | **No casados** · Décote 1,778 vs 1,470 |
| **Alemania § 32a Splitting** (0% iglesia, SS incl.) | 95k / 25k EUR | 23,401.41 EUR | **20,299.08 EUR** | 23,401.41 EUR | **-3,102.33 EUR Bono** (-259/m) | **Conjunta** · **IV+Faktor (0.8741)** = 0 deuda |

Observa la diferencia decisiva en el caso **España IRPF Dos Sueldos (45,000 EUR + 35,000 EUR)**: el tipo efectivo conjunto se dispara al **24.10%** (tipo marginal **42.08%**) frente al **17.93%** en tributación individual (**14,347.68 EUR** frente a **19,278.20 EUR**). Presentar dos declaraciones individuales ahorra exactamente **4,930.52 EUR** (410.88 EUR cada mes) sin cambiar un solo euro de sueldo.

## Curva de Reparto Salarial y Retenciones en Pareja

Para una misma renta familiar total, cómo se reparte el ingreso entre ambos miembros (desde 100%/0% hasta 50%/50%) decide el signo del efecto matrimonial:

- **Máximo Ahorro en Asimetría (100%/0% u 80%/20%):** En España, la reducción conjunta de 3,400 EUR triunfa solo cuando un cónyuge tiene ingresos muy bajos o nulos; en Alemania y Francia, el promediado fiscal premia fuertemente la asimetría (**-3,102.33 EUR** en Alemania y **-1,974.52 EUR** en Francia).
- **Retención Mensual Justa (PAS y Steuerklassen):** En Francia, la tasa individualizada evita que el cónyuge con menos ingresos pague impuestos desproporcionados (**0.00%** frente a **14.94%** en 65k/18k). En Alemania, elegir **IV+Faktor (0.8741)** retiene exactamente **1,691.59 EUR/mes** y evita tanto pagar **1,689.23 EUR** de golpe (clase III/V) como prestarle **3,102.33 EUR** al fisco todo el año (clase IV/IV).

Si alguno de los cónyuges cobra guardias, horas extra o incentivos comerciales que alteran el reparto anual, inclúyelos usando la [Calculadora de Horas Extras](/es/calculadoras/calculadora-de-horas-extras) y la [Calculadora de Comisiones](/es/calculadoras/calculadora-de-comisiones).

## Convertir el Ahorro Fiscal Familiar en Patrimonio Real

Tanto si ahorras 4,930.52 EUR evitando la conjunta en España como si capturas un bono de 5,744 USD en EE. UU., conecta tu optimización tributaria con el resto de tu planificación familiar:

1. **Aportaciones Pre-Impuestos y Retiro:** Cada 5,000 EUR deducibles adicionales en nuestro perfil español ahorran **2,250.00 EUR** (y cada 10,000 USD en EE. UU. ahorran hasta **4,200.00 USD**). Proyecta el ahorro conjunto para el retiro en la [Calculadora de Crecimiento 401(k)](/es/calculadoras/calculadora-de-crecimiento-401k), la [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira), la [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion) y la [Calculadora FIRE de Retiro Anticipado](/es/calculadoras/calculadora-fire-retiro-anticipado).
2. **Liquidez e Inversión Familiar:** Canaliza los reembolsos fiscales hacia tus metas en la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), la [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento) y la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), descontando el IPC en la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion).
3. **Vivienda y Balance en Pareja:** Evalúa la capacidad hipotecaria combinada del hogar con la [Calculadora de Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda), la [Calculadora de Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso), la [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), la [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto) y la [Calculadora Financiera](/es/calculadoras/calculadora-financiera).

## Preguntas Frecuentes

### ¿Cuándo conviene la declaración conjunta frente a la individual en el IRPF 2026 de España?

En España, la tributación conjunta aplica una reducción de 3,400 EUR sobre la base imponible pero mantiene un único mínimo personal de 5,550 EUR y acumula ambas rentas en una sola escala progresiva. Por ello suele compensar cuando uno de los cónyuges no trabaja o ingresa menos de 3,400 EUR netos. En una pareja con dos sueldos (45,000 EUR y 35,000 EUR con 1 hijo), la declaración individual paga 14,347.68 EUR frente a 19,278.20 EUR en conjunta —ahorrando 4,930.52 EUR al año por declarar por separado.

### ¿Por qué la declaración conjunta penaliza a las parejas españolas con dos sueldos?

Al sumar dos salarios sobre la misma tabla progresiva del IRPF sin duplicar los tramos ni el mínimo personal de 5,550 EUR, el segundo salario salta directamente a tipos marginales elevados (42.08 por ciento marginal conjunto frente al 34.60 por ciento y 28.06 por ciento individuales en nuestro ejemplo de 45,000 EUR / 35,000 EUR). La reducción de 3,400 EUR no logra compensar ese salto de tramo.

### ¿Qué provoca la penalización fiscal por matrimonio en Estados Unidos en 2026?

Bajo las tablas del IRS 2026, dos profesionales de ingresos altos iguales (420,000 USD cada uno, 840,000 USD totales, 24,500 USD de 401(k) cada uno, tope SALT de 10,000 USD y 5 por ciento estatal) pagan 257,818.50 USD como solteros frente a 263,734.50 USD en declaración conjunta: una penalización de 5,916.00 USD anuales (493.00 USD/mes) impulsada por el límite compartido SALT (4,290 USD) y los recargos Medicare/NIIT (1,350 USD).

### ¿Cuándo genera el matrimonio un gran bono fiscal en Estados Unidos?

Cuando existe fuerte asimetría salarial entre cónyuges, declarar conjuntamente (Married Filing Jointly) traslada ingresos del tramo alto a los tramos bajos desaprovechados del otro cónyuge. En una familia estadounidense de 180,000 USD y 20,000 USD (1 hijo, 12,000 USD pre-tax y 4.5 por ciento estatal), la cuota conjunta cae de 34,455.00 USD a 28,711.00 USD —un bono fiscal de 5,744.00 USD anuales.

### ¿Cómo funciona el Quotient Familial y la Décote para matrimonios o PACS en Francia en 2026?

En Francia, casarse o firmar un PACS divide la base imponible en 2 partes fiscales: una pareja asimétrica de 65,000 EUR y 18,000 EUR ahorra exactamente 1,974.52 EUR anuales (8,740.96 EUR en conjunto frente a 10,715.48 EUR por separado). En cambio, dos rentas modestas iguales de 20,556 EUR sufren una penalización de 308.00 EUR porque dos décotes individuales (2 × 889 EUR) superan la décote conjunta de 1,470 EUR.

### ¿Cuánto ahorra el Ehegattensplitting alemán del § 32a EStG en 2026?

El sistema alemán suma ambos ingresos gravables, divide por dos, calcula el impuesto según el § 32a EStG 2026 (mínimo exento de 12,348 EUR) y multiplica por dos. Una pareja de 95,000 EUR y 25,000 EUR reduce su impuesto de 23,401.41 EUR a 20,299.08 EUR, logrando un bono de 3,102.33 EUR al año.

### ¿Cómo puedo reducir el IRPF en España si mi pareja y yo declaramos de forma individual?

En nuestro ejemplo español de 45,000 EUR y 35,000 EUR (donde elegir declaración individual ahorra ya 4,930.52 EUR), aportar 5,000 EUR adicionales a instrumentos deducibles antes de impuestos reduce la factura fiscal en 2,250.00 EUR extra. También conviene revisar retribución flexible y deducciones autonómicas.

### ¿Es obligatorio elegir siempre la misma modalidad de declaración (conjunta o individual) cada año?

No. Tanto en el IRPF español como en el IRS estadounidense puedes cambiar libremente cada ejercicio fiscal entre declaración individual y conjunta según varíen vuestros ingresos, bajas laborales, excedencias o nacimiento de hijos.
