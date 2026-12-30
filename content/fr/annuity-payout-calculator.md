---
metaTitle: "Versement de Rente 2026 : Revenu & Durée"
metaDescription: "Calculateur de versement de rente 2026 : rente à durée fixe, longévité du capital, seuil perpétuel, inflation, fiscalité, capital requis et export CSV."
faqs:
  - question: "Quel revenu mensuel verse une rente de USD 500 000 sur 20 ans à 5,5 % ?"
    answer: "Placer USD 500 000 à 5,5 % par an sur 20 ans (240 mensualités à terme échu, capital résiduel USD 0) génère une rente brute de USD 3 439,44/mois (USD 41 273,24/an) et USD 825 464,77 de retraits cumulés (USD 325 464,77 d'intérêts). Sous le régime d'imposition des seuls gains (part exonérée de capital de 60,57 %) à 22 %, la rente nette s'établit à USD 3 141,09/mois."
  - question: "Qu'est-ce que le seuil perpétuel et quand un capital de USD 500 000 ne s'épuise-t-il jamais ?"
    answer: "Le seuil perpétuel vaut Capital * (Rendement Annuel / 12), soit le montant mensuel couvert intégralement par les intérêts sans consommer le capital. Sur USD 500 000 à 5,5 %, ce plancher est de USD 2 291,67/mois : retirer USD 2 200/mois rend la rente perpétuelle, alors que retirer USD 3 500/mois épuise le capital en exactement 19 ans et 5 mois (232,57 mois)."
  - question: "Quel écart net entre une rente non qualifiée (ratio d'exclusion) et un plan retraite imposé à 100 % ?"
    answer: "Dans une rente constituée après impôt, 60,57 % de chaque échéance représente le remboursement exonéré du capital (USD 71 602,25 d'impôts cumulés à 22 %, USD 3 141,09/mois nets). Dans un plan retraite défiscalisé à l'entrée (PER / IRA / 401k) imposé à 100 % à la sortie, l'impôt grimpe à USD 168 708,55 et la rente nette descend à USD 2 492,29/mois sur le profil avec legs de USD 100 000."
  - question: "Comment la conservation d'un legs résiduel de USD 100 000 modifie-t-elle la rente mensuelle ?"
    answer: "Préserver USD 100 000 en fin de 20e année réduit légèrement le capital consommé tout en continuant de capitaliser. Sur USD 500 000 à 5,5 % sur 20 ans (terme d'avance), la rente brute demeure à USD 3 195,24/mois (USD 38 342,85/an) tout en transmettant USD 100 000 intacts aux héritiers."
  - question: "À quel point 2,5 % d'inflation annuelle érodent-ils une rente fixe sur 20 ans ?"
    answer: "Même 2,5 % d'inflation amputent près de 39 % du pouvoir d'achat en vingt ans : une rente fixe de USD 3 439,44/mois ne conserve que 61,03 % de sa valeur en année 20, soit USD 2 098,99/mois d'aujourd'hui. Démarrer avec une rente indexée de USD 2 784,21/mois progressant de 2,5 %/an préserve un pouvoir d'achat constant."
  - question: "Quel capital de départ faut-il pour percevoir USD 4 000 par mois pendant 25 ans ?"
    answer: "Avec le Mode 3 (Solveur de Capital Requis), financer USD 4 000/mois (USD 48 000/an, USD 1 200 000 versés au total) sur 25 ans à 5,5 % nécessite un capital de départ de USD 651 372,98 (USD 548 627,02 d'intérêts implicites), contre USD 872 727,27 pour une rente perpétuelle infinie."
  - question: "Quelle est la sensibilité du capital retraite requis selon le rendement (3 % vs 7 %) ?"
    answer: "Le taux de rendement change radicalement l'effort d'épargne pour USD 4 000/mois sur 25 ans : à 3 % il faut USD 843 505,81 ; à 4 % USD 757 809,93 ; à 5 % USD 684 240,19 ; à 6 % USD 620 827,46 ; et à 7 % seulement USD 565 947,61 — un écart de USD 277 558."
  - question: "Puis-je exporter le tableau annuel de décaissement et de pouvoir d'achat réel en CSV ?"
    answer: "Oui. Chaque mode génère un tableau annuel complet (capital initial, retrait brut, intérêts, fiscalité, rente nette, pouvoir d'achat réel et solde final) exportable en CSV RFC-4180 en un clic."
---

# Calculateur de Versement de Rente 2026 : Rente Certaine, Seuil Perpétuel, Fiscalité et Capital Requis

Convertir un patrimoine accumulé en revenus réguliers durables représente le défi majeur de la retraite. Retirer trop vite expose au risque d'épuisement du capital ; négliger l'inflation ramène une rente fixe de `USD 3 439/mois` à seulement `USD 2 099/mois` de pouvoir d'achat réel au bout de vingt ans ; ignorer la fiscalité d'enveloppe crée un écart d'impôts proche de `USD 100 000`. Notre **Calculateur de Versement de Rente 2026** réunit trois moteurs complets de décaissement : **Rente à Durée Fixe** (ratio d'exclusion fiscale vs. fiscalité intégrale, capital résiduel transmis et départ indexé inflation), **Longévité du Fonds & Détecteur de Rente Perpétuelle**, et **Solveur Inversé de Capital Requis** avec matrice de sensibilité `3 %–7 %` et **export CSV**.

Articulez votre stratégie de décaissement avec la phase d'épargne dans notre [Calculateur de Rente](/fr/calculatrices/calculateur-rente), notre [Calculatrice de Retraite](/fr/calculatrices/calculatrice-de-retraite), notre [Calculatrice FIRE Retraite Anticipée](/fr/calculatrices/calculatrice-fire-retraite-anticipee) et notre [Calculateur de Valeur Actuelle](/fr/calculatrices/calculateur-valeur-actuelle).

## Formule de Rente Certaine, Legs Résiduel et Seuil de Rente Perpétuelle

Pour un capital initial `P`, un legs résiduel ciblé `L_fin` au terme de `N = m * t` périodes (`m` versements par an), un taux périodique `i = r / m` et un indicateur d'échéance `delta` (`0` terme échu, `1` terme d'avance), la rente périodique `W`, le plancher perpétuel `W_perp` et le taux d'exonération de capital `ER` obéissent à :

$$W = \frac{P - L_{\text{fin}}(1+i)^{-N}}{\dfrac{1 - (1+i)^{-N}}{i}\cdot(1+i)^{\delta}}, \qquad W_{\text{perp}} = \frac{P \cdot i}{(1+i)^{\delta}}, \qquad ER = \min\left(1,\; \frac{P - L_{\text{fin}}}{N \cdot W}\right)$$

Dès que votre retrait souhaité reste inférieur ou égal à `W_perp`, les seuls intérêts financent la rente et le capital dure **à l'infini (rente perpétuelle)**. Au-dessus, la durée exacte d'épuisement s'obtient via `N = -ln(1 - P*i / W_cible) / ln(1 + i)`. Approfondissez les calculs d'actualisation et de capitalisation avec notre [Calculateur de Valeur Future](/fr/calculatrices/calculateur-valeur-future), [Calculatrice d'Intérêts Composés](/fr/calculatrices/calculatrice-interets-composes), [Calculateur de la Règle des 72](/fr/calculatrices/calculateur-regle-des-72) et [Calculatrice Financière](/fr/calculatrices/calculatrice-financiere).

## Scénarios Vérifiés du Moteur 2026 sur les Trois Modes de Décaissement

Toutes les données ci-dessous sont calculées directement par notre moteur vérifié 2026 pour un **capital de `USD 500 000` placé à `5,5 %`** (`2,5 %` d'inflation, tranche fiscale `22 %`) :

| Mode & Scénario 2026 | Paramètres Clés | Rente Brute Mensuelle | Rente Nette d'Impôt | Retraits Bruts / Intérêts | Impôt Total | Valeur Réelle An 20 / Durée |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mode 1 : Non Qualifiée (`20 ans`)** | USD 500k · `5,5 %` · `0` legs · Échu | **USD 3 439,44/mois** (`USD 41 273/an`) | **USD 3 141,09/mois** (`60,57 %` ex.) | USD 825 464,77 / USD 325 464,77 | **USD 71 602,25** | **USD 2 098,99/mois** (`61,03 %`) |
| **Mode 1 : Qualifiée + `USD 100k` Legs** | USD 500k · `5,5 %` · `USD 100k` · Av. | **USD 3 195,24/mois** (`USD 38 343/an`) | **USD 2 492,29/mois** (`100 %` taxé) | USD 766 857,05 / USD 366 857,05 | **USD 168 708,55** | **USD 1 949,96/mois** + `USD 100k` |
| **Mode 2 : Retrait Fixe (`USD 3 500`)** | USD 500k · `5,5 %` · `USD 3 500/mois` | **USD 3 500,00/mois** | **USD 3 202,97/mois** | USD 814 003,03 / USD 314 003,03 | Capital exonéré | **`19 ans, 5 mois`** (`232,57 m`) |
| **Mode 2 : Perpétuelle (`USD 2 200`)** | USD 500k · `5,5 %` · `<= USD 2 291,67` | **USD 2 200,00/mois** | **USD 1 716,00/mois** | Infini (**Perpétuelle**) | Intérêts seuls | **Capital Préservé à Vie** |

Examinez ensuite le Mode 3 (**Solveur de Capital Requis** pour **`USD 4 000/mois` = `USD 48 000/an` pendant `25` ans** = `USD 1 200 000` versés) :

| Rendement Annuel Supposé | Capital de Départ Requis (`25 ans`) | Écart vs. Taux Prudent `3 %` | Capital Perpétuel (`5,5 %`) |
| :--- | :--- | :--- | :--- |
| **`3,0 %` Prudent / Monétaire** | **USD 843 505,81** | Référence | — |
| **`4,0 %` Obligataire** | **USD 757 809,93** | `-USD 85 695,88` | — |
| **`5,0 %` Équilibré** | **USD 684 240,19** | `-USD 159 265,62` | — |
| **`5,5 %` Scénario Central** | **USD 651 372,98** (`USD 548 627` int.) | `-USD 192 132,83` | **USD 872 727,27** |
| **`6,0 %` Croissance Modérée** | **USD 620 827,46** | `-USD 222 678,35` | — |
| **`7,0 %` Dynamique Actions** | **USD 565 947,61** | **`-USD 277 558,20`** | — |

Trois enseignements patrimoniaux majeurs s'imposent :

- **Le régime fiscal modifie le revenu disponible de USD 649/mois :** L'exonération de la fraction capital (`60,57 %`) maintient `USD 3 141,09/mois` nets (`USD 71 602,25` d'impôts), contre `USD 2 492,29/mois` nets (`USD 168 708,55` d'impôts) sur un compartiment fiscalisé à `100 %` avec `USD 100 000` de legs.
- **L'inflation ampute de 39 % une rente fixe sur 20 ans :** À `2,5 %` par an (`2,93 %` de rendement réel), `USD 3 439,44` fixes valent **`USD 2 098,99`** réels en année 20 ; un départ indexé à **`USD 2 784,21/mois`** protège intégralement votre niveau de vie.
- **400 points de base de rendement déplacent le capital requis de USD 277 558 :** Passer de `3 %` (`USD 843 505,81`) à `7 %` (`USD 565 947,61`) illustre l'importance d'une allocation diversifiée durant la retraite.

## Coordonner Épargne Retraite, Supports Sécurisés et Fiscalité

Construisez une architecture de revenus retraite complète avec nos outils spécialisés :

- **Accumulation retraite et dividendes :** Projetez vos plans d'épargne et flux de dividendes avec la [Calculatrice de Croissance 401(k)](/fr/calculatrices/calculatrice-de-croissance-401k), la [Calculatrice Roth IRA](/fr/calculatrices/calculatrice-roth-ira), la [Calculatrice d'Investissement](/fr/calculatrices/calculatrice-investissement) et la [Calculatrice de Réinvestissement des Dividendes](/fr/calculatrices/calculatrice-de-reinvestissement-des-dividendes).
- **Obligations et liquidités de précaution :** Comparez la rente face à un portefeuille obligataire ou des livrets avec notre [Calculateur d'Obligations](/fr/calculatrices/calculateur-d-obligations), [Calculateur de Compte de Dépôt](/fr/calculatrices/calculateur-de-compte-de-depot), [Calculatrice d'Épargne](/fr/calculatrices/calculatrice-epargne) et [Calculatrice de Compte d'Épargne à Haut Rendement](/fr/calculatrices/calculatrice-de-compte-d-epargne-a-haut-rendement).
- **Performance, inflation et bilan patrimonial :** Auditez rendements, inflation et fiscalité grâce au [Calculateur de CAGR](/fr/calculatrices/calculateur-de-cagr), [Calculatrice TRI](/fr/calculatrices/calculatrice-tri), [Calculateur de ROI](/fr/calculatrices/calculateur-de-roi), [Calculatrice d'Inflation](/fr/calculatrices/calculatrice-inflation), [Calculatrice Impôt sur le Revenu](/fr/calculatrices/calculatrice-impot-revenu) et [Calculateur de Patrimoine Net](/fr/calculatrices/calculateur-de-patrimoine-net).

## Cinq Bonnes Pratiques pour Calibrer Vos Rentes en 2026

1. **Vérifiez toujours le pouvoir d'achat réel en année 20 :** Ne planifiez jamais vingt ans de retraite sans mesurer l'érosion de `2,5 %` d'inflation (`USD 3 439,44 -> USD 2 098,99`).
2. **Repérez votre plancher perpétuel avant de fixer vos retraits :** Savoir que `USD 2 291,67/mois` conservent `USD 500 000` intacts à `5,5 %` clarifie instantanément votre rythme de consommation du capital.
3. **Mixez enveloppes fiscalement complémentaires :** Combiner rachats faiblement fiscalisés et plans retraite défiscalisés lisse votre tranche marginale d'imposition.
4. **Testez le Mode 3 sur une hypothèse prudente à 4 % :** Vérifiez que vos dépenses vitales restent couvertes même si les marchés délivrent un rendement inférieur à la moyenne historique.
5. **Exportez votre tableau annuel en CSV :** Transmettez le détail brut/impôt/net/réel à votre conseiller patrimonial avant toute décision de conversion en rente viagère ou certaine.

## Questions Fréquentes (FAQ)

### Quel revenu mensuel verse une rente de USD 500 000 sur 20 ans à 5,5 % ?

Un capital de `USD 500 000` à `5,5 %` sur `20` ans (`240` échéances échues, `0` legs) verse **`USD 3 439,44/mois`** bruts (`USD 41 273,24/an`, `USD 825 464,77` cumulés). Avec `60,57 %` de capital exonéré à `22 %` d'impôt, la rente nette est de **`USD 3 141,09/mois`**.

### Qu'est-ce que le seuil perpétuel et quand un capital de USD 500 000 ne s'épuise-t-il jamais ?

Le seuil perpétuel s'établit à `USD 2 291,67/mois` (`USD 500 000 * 5,5 % / 12`). Retirer `USD 2 200/mois` préserve le capital à l'infini (`perpétuel`), alors que retirer `USD 3 500/mois` l'épuise en **`19` ans et `5` mois (`232,57` mois)**.

### Quel écart net entre une rente non qualifiée (ratio d'exclusion) et un plan retraite imposé à 100 % ?

Avec exonération du capital (`60,57 %`), l'impôt total s'élève à `USD 71 602,25` (`USD 3 141,09/mois` nets) ; sur une rente imposée à `100 %` avec legs de `USD 100 000`, l'impôt atteint `USD 168 708,55` pour `USD 2 492,29/mois` nets.

### Comment la conservation d'un legs résiduel de USD 100 000 modifie-t-elle la rente mensuelle ?

Réserver `USD 100 000` au terme des `20` ans sur `USD 500 000` à `5,5 %` (terme d'avance) ramène la rente brute à **`USD 3 195,24/mois`** (`USD 38 342,85/an`) tout en garantissant `USD 100 000` aux héritiers.

### À quel point 2,5 % d'inflation annuelle érodent-ils une rente fixe sur 20 ans ?

À `2,5 %` par an, la rente conserve `61,03 %` de son pouvoir d'achat en année 20 — soit **`USD 2 098,99/mois`** réels pour `USD 3 439,44` nominaux. Une rente indexée démarrant à **`USD 2 784,21/mois`** maintient un niveau de vie constant.

### Quel capital de départ faut-il pour percevoir USD 4 000 par mois pendant 25 ans ?

À `5,5 %`, verser `USD 4 000/mois` (`USD 1 200 000` bruts) sur `25` ans exige **`USD 651 372,98`** (`USD 548 627,02` d'intérêts implicites), contre **`USD 872 727,27`** pour une rente perpétuelle.

### Quelle est la sensibilité du capital retraite requis selon le rendement (3 % vs 7 %) ?

Pour `USD 4 000/mois` sur `25` ans, le capital requis passe de **`USD 843 505,81`** à `3 %` à `USD 757 809,93` (`4 %`), `USD 684 240,19` (`5 %`), `USD 620 827,46` (`6 %`) et **`USD 565 947,61`** à `7 %` (`USD 277 558` d'écart).

### Puis-je exporter le tableau annuel de décaissement et de pouvoir d'achat réel en CSV ?

Oui. Tous les modes fournissent l'échéancier annuel détaillé (brut, intérêts, impôts, net, valeur réelle et solde) en CSV RFC-4180.
