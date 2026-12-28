# Feuille de route
Les 100 cycles sont un maximum, pas un objectif. Aucun changement artificiel.

## Fait : lot 1 (cycles 1 à 8)
Voir ITERATION_LOG.md.

## Lot 2 proposé (sans décision du fondateur)
1. Tester sur un vrai iPhone : installation, voix, taille du texte, VoiceOver.
2. Bilan de semaine plus clair : une phrase, une action.
3. Unifier 31 jours et mini-leçons, qui se répètent en partie.
4. Alléger la page Aventure, trop longue.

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
