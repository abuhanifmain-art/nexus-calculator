---
metaTitle: "Calculadora Rendimiento Promedio (2026) – CAGR"
metaDescription: "Calcule la media geométrica (CAGR), media aritmética, arrastre de volatilidad, retorno real Fisher y TIR de aportaciones periódicas con fórmulas 2026."
metaKeywords: "calculadora rendimiento promedio, media geometrica vs aritmetica, cagr, arrastre de volatilidad, rentabilidad real fisher, tir cartera"
---

# Calculadora de Rendimiento Promedio: CAGR, Volatilidad y Retorno Real (2026)

Hablar del «rendimiento promedio» de una cartera de acciones, fondos indexados o ETF puede llevar a errores graves si no distinguimos entre promedios simples y tasas compuestas. La **Media Aritmética** sobreestima sistemáticamente el patrimonio final porque las ganancias y pérdidas porcentuales se acumulan de forma multiplicativa, no aditiva.

La calculadora interactiva superior integra tres motores financieros profesionales: **Retornos Periódicos y Arrastre de Volatilidad** (con desviación estándar `σ`, drawdown máximo, efecto de comisiones TER, impuestos e inflación exacta de Fisher), **Inicio y Fin (CAGR y Regla del 72)**, y **Flujos / DCA (TIR ponderada por capital)**. Para proyectar crecimiento compuesto o analizar inversiones concretas, combine esta herramienta con nuestra [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) y la [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto).

## Fórmula de la Media Geométrica (CAGR) y Arrastre de Volatilidad

Para una secuencia de retornos periódicos `r₁, r₂, ..., rₙ` a lo largo de `n` períodos (con `k` períodos por año: `1` anual, `4` trimestral, `12` mensual), la **Media Geométrica Anualizada (CAGR / TWR)** encadena todos los factores de capitalización `(1 + rᵢ)`:

$$
R_{\text{geo,anual}} = \left(\prod_{i=1}^{n} (1 + r_i)\right)^{\frac{k}{n}} - 1 \quad \approx \quad R_{\text{aritm,anual}} - \frac{\sigma_{\text{anual}}^{2}}{2}
$$

La diferencia entre el rendimiento aritmético y el geométrico (`R_aritm − R_geo`) es el **Arrastre de Volatilidad** (*volatility drag* o drenaje de varianza), aproximado por la mitad de la varianza anualizada (`σ² / 2`). Cuanto mayor es la dispersión de los rendimientos, menor es el capital compuesto real aunque el promedio simple parezca idéntico. Compruebe este efecto en índices históricos con nuestra [Calculadora de Rendimiento S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500) y nuestra [Calculadora de ROI](/es/calculadoras/calculadora-de-roi).

## Benchmarks Verificados 2026: Interés Compuesto Real vs. Ilusión Aritmética

La siguiente tabla reúne cálculos exactos verificados con nuestro motor financiero sobre cuatro escenarios de mercado:

| Escenario y Secuencia Anual | Capital Inicial | Media Aritmética | CAGR Geométrica | Arrastre Vol. (`σ`) | Saldo Final Real | Ilusión Aritmética | CAGR Real (Fisher) | Drawdown Máx. (Alza Nec.) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Ciclo Renta Variable 5A** (`+28,7%, -18,1%, +26,3%, +25,0%, +14,2%`; `2,5%` inf, `0,03%` TER) | `10.000 €` | `15,22%` | **`13,70%`** | `1,52%` (`17,39%`) | **`19.003,86 €`** | `20.306,70 €` (`+1.302,84 €`) | `10,93%` | `-18,10%` (`+22,10%`) |
| **Trampa Volatilidad ±50%** (`+50%, -50%`; `0%` inf/TER/imp) | `10.000 €` | `0,00%` | **`-13,40%`** | `13,40%` (`50,00%`) | **`7.500,00 €`** | `10.000,00 €` (`+2.500,00 €`) | `-13,40%` | `-50,00%` (`+100,00%`) |
| **Caída y Recuperación** (`-35%, +22%, +18%, +16%, +12%`; `2,5%` inf, `0,15%` TER) | `25.000 €` | `6,60%` | **`3,98%`** | `2,62%` (`21,05%`) | **`30.392,84 €`** | `34.413,28 €` (`+4.020,44 €`) | `1,45%` | `-35,00%` (`+53,85%`) |
| **Cartera 60/40** (`+11,4%, -14,2%, +17,6%, +14,8%, +8,5%, +9,2%`; `2,5%` inf, `0,10%` TER) | `50.000 €` | `7,88%` | **`7,33%`** | `0,55%` (`10,36%`) | **`76.444,12 €`** | `78.830,84 €` (`+2.386,72 €`) | `4,71%` | `-14,20%` (`+16,55%`) |

En el **Ciclo de Renta Variable a 5 años**, la volatilidad del `17,39%` genera un drenaje teórico `σ² / 2 = 1,51%`, casi idéntico al arrastre exacto del `1,52%`, pero proyectar con la media aritmética (`15,22%`) infla artificialmente el saldo final en **`1.302,84 €`**. Tras descontar una comisión TER del `0,03%` (`13,67%` CAGR neta, `18.975,38 €`) y un impuesto sobre plusvalías del `15%` al reembolso (o el tramo aplicable del ahorro del `19%` al `28%` en España), el saldo neto después de impuestos queda en **`17.629,07 €`** (`12,01%` CAGR). Evalúe el peso de las comisiones en nuestra [Calculadora de Fondos Mutuos](/es/calculadoras/calculadora-fondos-mutuos) y su impacto global en nuestra [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

## Asimetría del Drawdown: Por Qué las Pérdidas Pesan Más

Una caída reduce la base sobre la que se capitalizan futuras subidas, exigiendo una ganancia proporcionalmente mayor (`Alza necesaria = d / (1 − d)`):

| Caída Máxima (`d`) | Capital Restante (sobre `10.000 €`) | Ganancia Necesaria para Recuperar | Años para Recuperar al `8%` CAGR |
| :---: | :---: | :---: | :---: |
| `-10%` | `9.000 €` | **`+11,11%`** | `1,37` años |
| `-20%` | `8.000 €` | **`+25,00%`** | `2,90` años |
| `-35%` | `6.500 €` | **`+53,85%`** | `5,60` años |
| `-50%` | `5.000 €` | **`+100,00%`** | `9,01` años |
| `-75%` | `2.500 €` | **`+300,00%`** | `18,01` años |

Diversificar con renta fija o liquidez remunerada amortigua el drawdown máximo. Compare activos defensivos con nuestra [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos), la [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento) y la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros).

## Valor Inicial/Final (CAGR) frente a Flujos Periódicos (TIR / MWRR)

1. **Modo Inicio y Fin (CAGR sin aportes):** Si `10.000 €` crecen hasta `22.500 €` en `7` años (`+125,00%` acumulado), dividir `125% / 7` produce un engañoso **ROI simple anualizado del `17,86%`**. La **CAGR verdadera es del `12,28%`** (`2,25×` múltiplo), duplicando el capital cada **`5,98` años** (`5,86` años según la Regla del 72). Con `2,5%` de inflación, la **Ecuación de Fisher** arroja una **CAGR real del `9,54%`** (`18.928,47 €` de poder adquisitivo actual) y una comisión anual del `0,20%` reduce el capital final en `313,12 €` (`12,06%` CAGR neta). Complemente este cálculo con nuestra [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), la [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente) y la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion).
2. **Modo Flujos / DCA (TIR ponderada por capital):** Si parte de `10.000 €`, aporta `500 €` mensuales durante `10` años (`70.000 €` aportados en total) y alcanza `115.000 €` (`45.000 €` de ganancia, `64,29%` ROI simple sobre lo aportado), nuestro solucionador numérico calcula una **TIR efectiva anual exacta del `8,49%`** (`8,18%` nominal anual, **`5,85%` TIR real** ajustada por `2,5%` de inflación y `89.837,82 €` en euros constantes). Para flujos irregulares o reinversión de dividendos, utilice nuestra [Calculadora de TIR](/es/calculadoras/calculadora-tir), la [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos) y la [Calculadora Financiera](/es/calculadoras/calculadora-financiera).

## Planificación Patrimonial y Jubilación a Largo Plazo

Una mejora de apenas un punto porcentual en la CAGR neta transforma el capital disponible al retirarse. Modele sus objetivos de largo plazo con nuestra [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), la [Calculadora 401(k)](/es/calculadoras/calculadora-401k), la [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira), la [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad), la [Calculadora RMD](/es/calculadoras/calculadora-rmd) y la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes).

## Preguntas Frecuentes

### 1. ¿Cuál es la diferencia entre media aritmética y media geométrica (CAGR)?
La **media aritmética** suma los rendimientos de cada período y divide por el número de períodos, ignorando el interés compuesto. La **media geométrica (CAGR)** multiplica los factores `(1 + r)` y calcula la tasa anual constante equivalente que llevó el capital inicial hasta el capital final real. Siempre que existan variaciones entre períodos, la CAGR es menor que la media aritmética.

### 2. ¿Por qué ganar `+50%` y luego perder `-50%` da una CAGR de `-13,40%` y no `0%`?
Con `10.000 €`, subir un `+50%` lleva la cartera a `15.000 €`, pero caer un `-50%` después reduce el saldo a **`7.500 €`** (`-25,00%` acumulado). Aunque el promedio aritmético sea `0,00%`, el rendimiento compuesto anualizado es `(0,75)^(1/2) − 1 = -13,40%`, dejando una brecha de ilusión de `2.500 €`.

### 3. ¿Qué mide el arrastre de volatilidad (`σ² / 2`)?
Cuantifica la pérdida de crecimiento compuesto causada por la dispersión de los rendimientos. En nuestro ciclo bursátil de 5 años (`σ = 17,39%`), la aproximación `(0,1739)² / 2 = 1,51%` prácticamente coincide con la brecha exacta del `1,52%` entre el `15,22%` aritmético y el `13,70%` geométrico.

### 4. ¿Cuándo usar TWR (Media Geométrica) y cuándo usar TIR (MWRR)?
Use **Retornos Periódicos / TWR (Modo 1)** para comparar la habilidad de un fondo o ETF sin sesgo por sus entradas de dinero. Use **Flujos / TIR (Modo 3)** cuando quiera conocer la rentabilidad real que obtuvo su propio dinero con aportes mensuales (DCA): `10.000 € + 500 €/mes` durante `10` años hasta `115.000 €` equivalen a una TIR efectiva anual del **`8,49%`**.

### 5. ¿Cómo se calcula el rendimiento real ajustado por inflación?
Restar la inflación a la rentabilidad nominal solo es una aproximación imprecisa. Nuestro motor aplica la **Ecuación exacta de Fisher**: `r_real = (1 + r_nom) / (1 + π) − 1`. Con `12,28%` de CAGR nominal y `2,50%` de inflación anual, la CAGR real exacta es **`9,54%`** (no `9,78%`).

### 6. ¿Cómo anualizar rendimientos trimestrales o mensuales?
Seleccione **Trimestral (`4/año`)** o **Mensual (`12/año`)** en el Modo 1. Por ejemplo, cuatro trimestres de `+5%, -2%, +6%, +4%` arrojan una media geométrica trimestral del `3,20%` y una **CAGR anualizada exacta del `13,44%`** (`11.343,70 €` sobre `10.000 €`).

### 7. ¿Qué sucede si un período registra una pérdida del `-100%`?
Un rendimiento del `-100%` multiplica el capital por cero (`1 − 1 = 0`), llevando el patrimonio final a `0,00 €` (`-100,00%` CAGR) sin importar las ganancias previas. La calculadora detecta esta pérdida total de forma segura sin producir errores `NaN`.

### 8. ¿Qué tan precisa es la Regla del 72 frente al tiempo exacto de duplicación?
La Regla del 72 (`72 / CAGR%`) es muy precisa entre el `6%` y el `10%`. Al `12,28%` de CAGR, la Regla del 72 estima `5,86` años frente al cálculo logarítmico exacto `ln(2) / ln(1,1228)` de **`5,98` años**. El Modo 2 muestra ambos valores simultáneamente.
