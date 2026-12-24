---
title: "Calculadora de Impuestos sobre la Renta"
metaTitle: "Calculadora de Impuestos 2026 — IRPF y Neto"
description: "Calcula el IRPF 2026 por tramos progresivos, Seguridad Social, sueldo neto mensual, impacto fiscal de bonus y comparativa de escenarios."
metaDescription: "Calcula tu IRPF 2026 y sueldo neto real en España, EE. UU., Francia, Alemania o Reino Unido: tramos progresivos, tipo marginal, efectivo y Seguridad Social."
metaKeywords: "calculadora de impuestos 2026, calculadora irpf 2026, salario neto, tramos irpf, tipo marginal efectivo, retencion nomina"
faqs:
  - question: "¿Cuáles son los tramos progresivos del IRPF en 2026?"
    answer: "La escala general combinada de referencia (estatal + autonómica) se divide en seis tramos progresivos: 19 % hasta 12.450 €, 24 % de 12.450 € a 20.200 €, 30 % de 20.200 € a 35.200 €, 37 % de 35.200 € a 60.000 €, 45 % de 60.000 € a 300.000 € y 47 % por encima de 300.000 €."
  - question: "Si me suben el sueldo y salto de tramo en el IRPF, ¿cobro menos dinero neto?"
    answer: "Nunca. En un impuesto progresivo solo la parte del salario que entra en el tramo superior tributa al tipo más alto, jamás la totalidad de tu sueldo. Un aumento bruto siempre se traduce en más dinero neto en tu cuenta bancaria."
  - question: "¿Cuál es la diferencia entre tipo marginal y tipo efectivo del IRPF?"
    answer: "El tipo marginal es el porcentaje que se aplica a tu último euro ganado (por ejemplo, el 37 % en el tramo de 35.200 € a 60.000 €). El tipo efectivo es el IRPF total dividido entre tu salario bruto: con 45.000 € brutos (sin plan de pensiones), el IRPF es de 9.478,08 €, un tipo efectivo del 21,1 %."
  - question: "¿Cuánto se descuenta por Seguridad Social a cuenta del trabajador en 2026?"
    answer: "Las cotizaciones salariales estándar suman un 6,48 % sobre el salario bruto (4,70 % contingencias comunes, 1,55 % desempleo, 0,10 % formación profesional y 0,13 % MEI), con un tope máximo anual de base de cotización de 61.214 € (máximo 3.966,67 € al año)."
  - question: "¿Cuánto sueldo neto queda con 45.000 € brutos anuales en España en 2026?"
    answer: "Para un contribuyente individual con 45.000 € brutos (sin plan de pensiones), la Seguridad Social asciende a 2.916,00 € y el IRPF neto tras el mínimo personal (5.550 €) y los 2.000 € de gastos deducibles es de 9.478,08 €, dejando 32.605,92 € netos anuales (2.717,16 € en 12 pagas)."
  - question: "¿Cuánto ahorra aportar 1.500 € a un plan de pensiones individual?"
    answer: "El aporte reduce directamente tu base liquidable al tipo marginal. Con 45.000 € brutos (tramo marginal del 37 %), aportar 1.500 € recorta el IRPF en exactamente 555,00 € (de 9.478,08 € a 8.923,08 €), de modo que ahorrar 1.500 € solo cuesta 945,00 € de salario neto inmediato."
  - question: "¿Cómo influye el mínimo personal y la tributación conjunta en el cálculo?"
    answer: "El mínimo personal general de 5.550 € genera una minoración de cuota de 1.054,50 € (5.550 € × 19 %) que reduce directamente el impuesto resultante. Además, la tributación conjunta matrimonial aplica una reducción adicional de 3.400 € sobre la base imponible (2.150 € en unidad monoparental)."
  - question: "¿Puedo comparar el sueldo neto de España con EE. UU., Francia, Alemania o Reino Unido?"
    answer: "Sí. Nuestra herramienta incorpora los baremos oficiales 2026 de cinco países (España IRPF, EE. UU. IRS + FICA, Francia Barème + Quotient Familial, Alemania § 32a EStG + Soli y Reino Unido HMRC + NI) y una pestaña de comparativa lado a lado."
---

## Cómo Funciona el IRPF Progresivo en 2026 y por Qué Tu Tipo Efectivo Es Mucho Menor

Al negociar una oferta laboral o planificar tu presupuesto familiar, el **salario bruto anual** suele generar una ilusión engañosa: lo que determina tu capacidad real de ahorro e hipoteca es tu **sueldo neto mensual** tras descontar el IRPF y las cotizaciones a la Seguridad Social. Gracias a la estructura **progresiva por tramos**, tu salario no tributa entero al porcentaje del último escalón, sino que cada fracción rellena un tramo diferente de menor a mayor tipo.

Nuestro **Estudio Fiscal Progresivo 2026** calcula al instante los tramos oficiales de **España (IRPF + Seguridad Social)**, **EE. UU. (IRS + FICA)**, **Francia**, **Alemania** y **Reino Unido**, despliega una gráfica por tramos, y ofrece módulos dedicados para medir el **impacto neto de un bonus o subida**, el **escudo fiscal de aportes pre-impuestos** y la **comparativa lado a lado** entre regímenes o estados civiles.

## Fórmula del Impuesto Progresivo por Tramos y Tipo Efectivo

Sobre la base liquidable `Y = max(0, Bruto - SS - AportesPreImpuestos - Deducciones)`, la cuota íntegra se suma tramo a tramo antes de restar la minoración del mínimo personal (`M_p`):

$$T(Y) = \max\!\left(0,\; \sum_{i=1}^{k} \max\!\bigl(0,\; \min(Y,\, b_i) - b_{i-1}\bigr) \cdot r_i - M_p \right)$$

- **Deducciones automáticas 2026 (España):** El motor descuenta la Seguridad Social del trabajador (`6,48 %` hasta la base tope de `61.214 €`), los `2.000 €` de gastos deducibles generales por rendimientos del trabajo, la reducción por declaración conjunta (`3.400 €` matrimonio / `2.150 €` monoparental) y el crédito fiscal del mínimo personal (`5.550 € × 19 % = 1.054,50 €`).
- **Tipo Marginal vs. Tipo Efectivo:** El tipo marginal determina cuánto tributa un bonus o cuánto ahorra un plan de pensiones; el tipo efectivo (`IRPF / Bruto`) refleja tu carga real promedio.

## Caso Práctico Verificado 2026: Salario Bruto de 45.000 € en España

Analicemos un trabajador individual con **45.000 € brutos anuales** en 2026, comparando sin aportación pre-impuestos frente a una aportación máxima de **1.500 € a un plan de pensiones**, así como un perfil de **65.000 € brutos** (donde la Seguridad Social alcanza su tope legal):

| Indicador Fiscal 2026 (España) | 45.000 € (Sin Plan) | 45.000 € (+1.500 € Plan) | 65.000 € (Sin Plan) |
| :--- | :---: | :---: | :---: |
| **Cotización Seguridad Social (6,48 %)** | 2.916,00 € | 2.916,00 € | 3.966,67 € *(tope)* |
| **Base Liquidable General** | 40.084,00 € | 38.584,00 € | 59.033,33 € |
| **Cuota IRPF Neta (tras mínimo personal)** | **9.478,08 €** | **8.923,08 €** | **16.489,33 €** |
| **Tipo Efectivo de IRPF** | 21,1 % | 19,8 % | 25,4 % |
| **Carga Total (IRPF + Seguridad Social)** | 27,5 % | 26,3 % | 31,5 % |
| **Salario Neto Anual** | **32.605,92 €** | **31.660,92 €** *(+1.500 € ahorrados)* | **44.544,00 €** |
| **Salario Neto Mensual (12 pagas)** | **2.717,16 €** | **2.638,41 €** | **3.712,00 €** |

### Cómo Optimizar Tu Nómina con los 3 Modos del Simulador

1. **Comprueba el Escudo Fiscal (Pestaña 2):** En el ejemplo de 45.000 €, el aporte de **1.500 €** rebaja la cuota de IRPF exactamente en **555,00 €** (`37 %` marginal), por lo que tu liquidez anual solo cae en **945,00 €** (un retorno fiscal instantáneo del **+58,7 %** sobre el desembolso neto).
2. **Calcula el Neto Real de Tu Bonus:** Antes de comprometer un gasto con una paga variable o aumento anual, usa el simulador de bonus para verificar si parte del extra salta del tramo del `30 %` al `37 %` o `45 %` y cuánto conservarás realmente tras IRPF y Seguridad Social.
3. **Compara Declaración Individual, Conjunta o Expatriación (Pestaña 3):** Contrasta instantáneamente cuánto cambia tu salario neto entre España, EE. UU. (por ejemplo, `$85.000` en un estado al `5 %` rinden `$60.802,50` netos), Francia (`50.000 €` con `2` partes ahorran `2.363,82 €` en IR) o Alemania (`60.000 €` con *Splitting* ahorran `4.972,39 €`).

## Calculadoras Fiscales, de Nómina y Finanzas Relacionadas

- **Salario y Nómina:** [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), [Salario Quincenal](/es/calculadoras/calculadora-de-salario-quincenal), [Salario por Hora a Anual](/es/calculadoras/calculadora-de-salario-por-hora-a-anual), [Salario Neto](/es/calculadoras/calculadora-de-salario-neto), [Horas Extras](/es/calculadoras/calculadora-de-horas-extras) y [Calculadora de Comisiones](/es/calculadoras/calculadora-de-comisiones).
- **Otros Impuestos:** [Impuesto por Matrimonio](/es/calculadoras/calculadora-impuesto-matrimonio), [Impuestos Sucesorios](/es/calculadoras/calculadora-de-impuestos-sucesorios), [Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas) y [Calculadora de IVA](/es/calculadoras/calculadora-iva).
- **Jubilación y Ahorro Pre-Impuestos:** [Calculadora 401(k)](/es/calculadoras/calculadora-401k), [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira), [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), [Seguro Social](/es/calculadoras/calculadora-de-seguro-social) y [Calculadora RMD](/es/calculadoras/calculadora-rmd).
- **Presupuesto, Ahorro y Patrimonio:** [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), [Cuenta de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), [Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto) y [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas).
