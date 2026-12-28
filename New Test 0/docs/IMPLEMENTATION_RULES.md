# IMPLEMENTATION RULES

## Comment on change l'app
- Un fichier `index.html` (~2 Mo), ~60 modules empilés. On **ajoute** un module en fin de fichier ; on ne réécrit pas le cœur.
- Chaque module : commentaire d'en-tête (cycle, pourquoi), CSS préfixé (`.x1…`), données dans sa propre clé `protocol_<nom>_v1`.
- Pas de MutationObserver qui réécrit le DOM sans vérifier s'il a déjà la bonne valeur (sinon boucle infinie).
- Textes en FR / EN / HU. Toute saisie affichée passe par `esc()` (injection).
- Champs ≥ 16 px, cibles ≥ 44 px, `prefers-reduced-motion` respecté.

## Validation (pas de lint ni de typage : pas d'outillage dans ce projet)
| Étape | Commande | Quand |
|---|---|---|
| Smoke | `node tests/smoke.mjs <url>` | chaque changement |
| Labo | `node tests/lab.mjs <url> 20 40 <graine>` (×2 graines) | chaque lot |
| Captures | 320, 390, 430, 768, 1024, 1440 px | changement visuel |
| iPhone réel | méthode dans TEST_REPORT | chaque lot, par Charles |

Un problème critique (perte de données, sécurité, écran bloqué) bloque la publication, quelle que soit la note.

## Modes de conversation (commandes réutilisables)
- **AUDIT** : refaire l'état des lieux (code, parcours, captures, labo) → QUALITY_SCORE.
- **RESEARCH** : recherche web documentée → RESEARCH_DATABASE (source, date, idée, adaptation).
- **EVOLVE** : prendre la prochaine opportunité de PLAN, faire, tester, documenter.
- **DESIGN / MOBILE / WEB / GAME / LUMI** : même boucle, limitée au thème.
- **SIMULATE** : lancer le labo avec de nouvelles graines / personas.
- **TEST** : smoke + labo + captures, sans rien changer.
- **CRITIC** : chercher pourquoi la dernière nouveauté pourrait échouer.
- **FOUNDER** : poser ≤ 5 questions (FOUNDER_QUESTIONS).
- **RELEASE** : PR, merge, Vercel, artifact, rapport.
- **CONTINUE** : lire PROJECT_STATE et faire « Prochaine action exacte ».

## Boucle d'un cycle
Recherche → observation → hypothèse → priorité (impact / risque / effort) → design → implémentation minimale → test → simulation → critique → mesure → décision → doc → checkpoint.
