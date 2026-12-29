# Tests du 28/12/2026
Playwright avec Chrome sur ordinateur, tailles simulées. **Aucun vrai iPhone, ni VoiceOver, ni utilisateur.** Pas de lint, de types ni de build dans ce projet.

| Test | Résultat |
|---|---|
| parcours.py, graines 1001 à 2000, 14 jours chacun | 1000 parcours, 265 803 actions, 10 095 nuits, 0 erreur |
| economie.py, 5 profils, 365 jours | voir EXPERIMENTS.md |
| ecrans.py, 8 tailles, clair et nuit, 9 écrans | 144 écrans, aucun débordement |
| axe sur 36 de ces écrans | 1 alerte : le message « Nouveau badge » mesuré pendant qu'il s'efface. Pas un défaut. |
| audit.py | 0 défaut |
| lot1.py et lot2.py | 16 sur 16 et 9 sur 9 |
| 31jours.py | réussi |
| Hors connexion | l'app se rouvre serveur coupé |

Simulé : voix, écran qui reste allumé. Non vérifié : guide d'installation sur iPhone, taille du texte iOS.
10 000 parcours étaient l'horizon demandé : 1000 lancés. Le simulateur accepte n'importe quel nombre.

## À faire sur iPhone
1. Ajouter à l'écran d'accueil et ouvrir en mode avion.
2. Écouter une histoire, écran allumé puis verrouillé.
3. Changer la taille du texte dans les réglages iPhone.
4. Parcourir l'accueil avec VoiceOver.

## Lot 3, 29/12/2026
400 parcours (graines 3101 à 3500), 0 erreur après correction. 144 écrans sans débordement. lot1 16 sur 16, lot2 9 sur 9, lot3 12 sur 12.
