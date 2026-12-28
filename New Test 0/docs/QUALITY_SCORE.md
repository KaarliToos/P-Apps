# QUALITY SCORE (évaluation interne, pas de tests utilisateurs)

| Critère | Avant Lot 2 | Après Lot 2 | Pourquoi |
|---|---|---|---|
| Design | 7 | 7 | Identité forte et cohérente (Fredoka, contours, Lumi). Beaucoup de surcouches visuelles (199 `!important`). |
| UX | 5 | 5 | ~11 écrans avant la 1re action ; outils utiles verrouillés derrière l'XP ; plusieurs popups « Nouveau ». |
| Expérience iPhone | 5 | 6.5 | Safe areas ✓, icône ✓. Lot 2 : plus de zoom des champs, haptique (iOS 18+), barre d'état, hors connexion. Manque : taille dynamique, notifications. |
| Utilité quotidienne | 6 | 6 | 3 anneaux du jour, to-do, jeûne, pomodoro… mais plusieurs verrouillés au début. |
| Intelligence de Lumi | 3 | 3 | Textes et conseils pré-écrits, aucune vraie adaptation (pas d'IA). |
| Gamification | 7 | 7 | XP, niveaux, LumiCoins, quêtes, album, maison de Lumi ; sans punition. |
| Performances | 6 | 6 | 0,5 s en local ; 2,1 Mo en un seul fichier, 52 scripts : lourd en 4G. |
| Stabilité | 6 | 7 | 0 erreur JS sur le parcours complet ; test automatique ajouté. Architecture fragile (61 surcouches de pages). |
| Sécurité & confidentialité | 6 | 6 | Tout reste sur le téléphone, aucune clé dans le code ; sauvegarde non chiffrée. |
| Accessibilité | 5 | 5.5 | Tous les boutons ont un nom, zones ≥ 44 px, animations réduites respectées ; tailles en px fixes (pas de taille dynamique). |
| **Total** | **56** | **59** | |

## Les 10 améliorations les plus importantes
1. Lumi vraiment utile : briefing du matin, bilan du soir, action adaptée à l'énergie (Q1).
2. Premier lancement en moins d'1 minute (Q2).
3. Outils essentiels ouverts dès le jour 1 (Q3).
4. Consolider les 52 scripts empilés (accord nécessaire : architecture).
5. Alléger le fichier (2,1 Mo) : traductions et Learning Lab à la demande.
6. Texte qui suit la taille choisie dans l'iPhone (taille dynamique).
7. Notifications utiles et rares (Q4).
8. Sauvegarde chiffrée + synchro entre appareils.
9. Météo et états vides plus clairs.
10. Tests sur iPhone réel à chaque lot (méthode dans le rapport).
