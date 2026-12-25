---
title: "Calculateur de Rente"
metaTitle: "Calculateur de Rente 2026 : VA, VF & Arrérages"
description: "Calculez Valeur Actuelle (VA), Valeur Acquise (VF), arrérages mensuels garantis, rente à terme échu ou d'avance, rente différée en 2 phases, frais, inflation et export CSV."
metaDescription: "Calculateur de Rente 2026 gratuit : capital requis (VA), valeur future (VF), arrérages mensuels, terme échu vs d'avance, rente différée et CSV."
metaKeywords: "calculateur de rente 2026, valeur actuelle rente, valeur future rente, arrerages mensuels, rente terme echu avance, rente differee"
faqs:
  - question: "Quelle est la différence entre une rente à terme échu et payable d'avance ?"
    answer: "Une rente à terme échu verse chaque arrérage en fin de période (ex. fin de mois), tandis qu'une rente payable d'avance effectue le flux dès le premier jour de la période. La rente d'avance capitalise une période supplémentaire et accroît la VA ou la VF exactement du facteur (1 + r)."
  - question: "Quel capital (VA) faut-il en 2026 pour recevoir 1 500 € par mois pendant 20 ans ?"
    answer: "Avec un rendement annuel net de 3,60 % (0,30 %/mois) sur 240 mois à terme échu, le capital exact requis aujourd'hui est de 256 361,41 €. Ce capital distribue 360 000 € cumulés, dont 103 639 € proviennent des intérêts composés."
  - question: "Comment est fiscalisée une rente viagère à titre onéreux (RVTO) en France ?"
    answer: "Seule une fraction imposable dépendante de l'âge d'entrée en jouissance est soumise à l'IR et aux 17,2 % de prélèvements sociaux : 70 % avant 50 ans, 50 % de 50 à 59 ans, 40 % de 60 à 69 ans, et seulement 30 % dès 70 ans."
  - question: "Comment fonctionne une rente différée en deux phases ?"
    answer: "La phase 1 capitalise un apport initial et des versements réguliers pendant N années ; la phase 2 convertit automatiquement le capital constitué en arrérages périodiques garantis pendant M années."
  - question: "Quelle différence entre rente certaine et rente viagère ?"
    answer: "Une rente certaine verse des arrérages sur une durée fixe (15, 20 ou 25 ans) et le solde reste transmissible aux héritiers en cas de décès. Une rente viagère garantit le revenu à vie mais aliène le capital sauf option de réversion ou d'annuités garanties."
  - question: "Comment l'inflation réduit-elle une rente à arrérages fixes ?"
    answer: "Sous 2,5 % d'inflation annuelle, un capital ou une rente fixe perd plus de 30 % de pouvoir d'achat en 15 ans. Activez l'indexation annuelle (COLA 1,5 %–2,5 %) ou consultez la colonne Valeur Réelle du tableau."
  - question: "Quel est l'impact des frais annuels de gestion sur une capitalisation longue ?"
    answer: "Sur 15 ans d'épargne (100 000 + 1 000/mois à 6 % brut), même 0,50 % de frais annuels retranche 29 724 unités au capital final avant liquidation."
  - question: "Comment convertir un taux annuel nominal pour des arrérages mensuels ou trimestriels ?"
    answer: "Notre moteur divise automatiquement le taux annuel net par la fréquence choisie (12 mensuel, 4 trimestriel, 2 semestriel, 1 annuel) et ajuste le nombre total de périodes sans risque d'erreur."
---

## Guide Complet 2026 : Calcul de Rente, Valeur Actuelle (VA), Valeur Acquise (VF) & Arrérages

Planifier un complément de retraite (PER, assurance-vie, FERR canadien, 2e pilier LPP suisse) ou évaluer une série de paiements réguliers repose sur les mathématiques exactes des **rentes financières**. Que vous cherchiez le **capital requis aujourd'hui (`VA`)**, le **capital accumulé à terme (`VF`)** ou l'**arrérage mensuel garanti**, le choix de la périodicité (`Mensuelle`, `Trimestrielle`, `Semestrielle`, `Annuelle`) et du terme (`Terme échu` vs `Payable d'avance`) détermine le montant exact.

Notre **Calculateur de Rente 2026** réunit **3 modes complémentaires** — **Capitalisation (`VF & VA`)**, **Rente Immédiate & Capital Cible** et **Rente Différée en 2 Phases** — avec modélisation des frais annuels, de l'inflation, de l'indexation COLA, de la part capital exonérée et export **CSV**.

---

## Formules Mathématiques (Terme Échu & Payable d'Avance)

Pour un taux périodique net `r = (i - f) / m` sur `n = m × t` périodes, la Valeur Acquise (`VF`) et la Valeur Actuelle (`VA`) à **terme échu** (multipliez le terme périodique par `1 + r` pour une rente **payable d'avance**) s'écrivent :

$$\text{VF} = C_0(1+r)^n + P \cdot \frac{(1+r)^n - 1}{r}, \qquad \text{VA} = P \cdot \frac{1 - (1+r)^{-n}}{r}$$

L'arrérage périodique garanti à partir d'un capital `VA` vaut directement : `P = VA × r / (1 − (1 + r)^−n)`.

---

## Exemples Chiffrés Vérifiés 2026

### Cas 1 : Financer une Rente de `1 500 €/mois` pendant 20 Ans à `3,60 %` Net (Terme Échu)
- **Paramètres mensuels :** `r = 0,30 %/mois`, `n = 240` mois.
- **Capital Initial Requis (`VA`) :** **`256 361,41 €`** (ou `257 130,49 €` payable d'avance).
- **Cumul des Arrérages :** **`360 000 €`** distribués en 20 ans, dont **`103 638,59 €`** d'intérêts composés (**`71,2 %`** de part capital exonérée ; arrérage net estimé **`1 422,27 €/mois`** à `18 %` sur la part intérêts).

### Cas 2 : Rente Immédiate de `250 000 €` à `4,80 %` sur 20 Ans (Terme Échu)
- **Arrérage Mensuel Garanti :** **`1 622,39 €/mois`** (`389 374,48 €` cumulés dont `139 374,48 €` d'intérêts ; part capital `64,2 %` ; net estimé `1 500,44 €/mois` à `21 %`).

---

## Benchmarks Comparatifs 2026

| Scénario de Référence | Hypothèses | Résultat Clé | Indicateur Secondaire | Net / Réel |
| :--- | :--- | ---: | ---: | ---: |
| **France Cible `1 500 €`** | `1 500 €/mois` à `3,6 %`, 20a | **`256 361,41 €` VA** | Part capital `71,2 %` | `1 422,27 €/mois` net |
| **Espagne Immédiate** | `250 000 €` à `4,8 %`, 20a | **`1 622,39 €/mois`** | Cumul `389 374 €` | `1 500,44 €/mois` net |
| **Allemagne Épargne** | `500 €/mois` à `5,0 %`, 20a | **`205 516,83 €` VF** | Avance `+856,32 €` | `125 421 €` réel (`2,5 %`) |
| **USA Différée 2 Phases** | `$100k + $1k/m`, 15a → 20a | **`$3,204.39/mois`** | Capital `$506,504` | `13,7 %` sur effort |

---

## 3 Points de Vigilance Avant de Liquider une Rente

1. **Vérifiez les frais sur arrérages :** Sur PER ou assurance-vie, `1 %–3 %` de frais sur chaque versement rognent immédiatement le revenu net.
2. **Comparez rente viagère vs rachats programmés :** Sur une assurance-vie de plus de 8 ans, les rachats programmés conservent la disponibilité du capital et profitent de l'abattement annuel sur gains (`4 600 €` / `9 200 €`).
3. **Anticipez la réversion conjoint :** Une réversion `60 %–100 %` réduit l'arrérage de `8 %–18 %` mais protège le foyer sur deux têtes.

---

## Calculatrices Associées : Retraite, Capitalisation & Patrimoine

- **Rentes et Retraite :** [Calculateur de Versement de Rente](/fr/calculatrices/calculateur-de-versement-de-rente), [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), [Calculateur RMD](/fr/calculatrices/calculateur-rmd), [Calculateur 401(k)](/fr/calculatrices/calculateur-401k), [Calculateur Roth IRA](/fr/calculatrices/calculatrice-roth-ira), [Calculateur de Sécurité Sociale](/fr/calculatrices/calculateur-de-securite-sociale)
- **Valeur Temps de l'Argent :** [Valeur Future](/fr/calculatrices/calculateur-valeur-future), [Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle), [Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculatrice TRI (IRR)](/fr/calculatrices/calculatrice-tri), [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr)
- **Placements et Taux :** [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement), [Fonds Communs](/fr/calculatrices/calculateur-fonds-communs), [Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes), [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), [Compte de Dépôt (CD)](/fr/calculatrices/calculateur-de-compte-de-depot)
- **Épargne, Inflation et Budget :** [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne), [Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement), [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), [Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu), [Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net), [Calculateur de Budget](/fr/calculatrices/calculateur-budget)
