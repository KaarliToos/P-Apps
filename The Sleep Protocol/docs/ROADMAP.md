# Feuille de route
Les 100 cycles sont un maximum, pas un objectif. Aucun changement artificiel.

## Fait : lots 1 et 2 (cycles 1 à 14)
Voir ITERATION_LOG.md.

## Plan
| Étape | Contenu | Réussi quand |
|---|---|---|
| Lot 3 | essai sur vrai iPhone, bilan de semaine en une phrase, Aventure plus courte, sources dans les leçons | essai iPhone sans blocage, 1000 parcours sans erreur |
| Lot 4 | suite après le jour 31, 31 jours et mini-leçons réunis | un an simulé sans jour vide |
| Lot 5 | décisions du fondateur : poussière, rappels, Lumi | selon les réponses |
| Test réel | 5 personnes pendant 7 jours | 4 sur 5 savent quoi faire sans aide |

## Bloqué par une décision
- Lumi avec une vraie IA (coût, données envoyées).
- Rappels du soir (demande un serveur ou une app native).
- Compte et synchronisation (données personnelles).
- Utilité de la poussière de rêve, qui ne se dépense pas.

## Technologie (aucun changement sans accord)
| Option | Pour | Contre |
|---|---|---|
| PWA (actuel) | rien à payer, déjà prêt | pas d'accès à Apple Santé, notifications via un serveur |
| Capacitor | garde le code actuel, App Store, notifications locales, Apple Santé par extension | compte développeur Apple, Mac ou service de build |
| React Native / Expo | sensation native | réécriture |
| SwiftUI | meilleure intégration iPhone | réécriture complète, iPhone seulement |

Recommandation : PWA pour valider l'usage, puis Capacitor si l'app doit aller sur l'App Store (test par TestFlight).
