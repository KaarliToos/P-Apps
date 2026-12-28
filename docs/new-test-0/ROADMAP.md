# Feuille de route
| Lot | Cycles | Contenu | État |
|---|---|---|---|
| 1 | 1-10 | Stabilité, données, iPhone, accessibilité | Fait, en attente d'essai iPhone et de validation |
| 2 | 11-18 | Accueil plus court : une action principale, le reste replié. En-tête sur une ligne | À lancer |
| 3 | 19-26 | Lumi utile : briefing du matin, bilan du soir, quête adaptée à l'énergie notée | Attend les réponses 2 et 3 |
| 4 | 27-34 | Un seul système de points et de niveaux (aujourd'hui XP, LumiCoin et pièces de to-do) | Attend un accord : modifie l'économie |
| 5 | ensuite | Notifications réelles, compte et synchronisation | Attend un accord : données personnelles, serveur |

La répartition suit l'audit. Pas de cycle ajouté pour atteindre 100.

## Technologie
| Option | Pour | Contre |
|---|---|---|
| **PWA (actuel)** | Gratuit, immédiat, une seule base | Pas d'Apple Santé, pas de vibration dans Safari |
| **Capacitor** | Garde le code, ouvre Santé, vibration, notifications, TestFlight | Compte Apple Developer payant, build Mac ou cloud |
| React Native / Expo | Plus natif | Tout réécrire |
| SwiftUI | Le meilleur rendu iPhone | Tout réécrire, iPhone seulement |

Recommandation : rester en PWA jusqu'à ce que l'usage quotidien soit prouvé, puis Capacitor. Aucun changement sans accord.
