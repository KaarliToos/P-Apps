# Tests du 28/12/2026
Outil : Playwright avec Chrome sur ordinateur, taille téléphone. **Aucun test sur un vrai iPhone ni avec VoiceOver.**

- Audit axe (WCAG A et AA, bonnes pratiques) : 10 écrans en clair et en nuit, plus l'intro. 0 défaut restant. Un outil automatique ne voit pas tout.
- Parcours complet des 31 jours, minuit passé, effacement, ancien utilisateur ado en 320 px : réussi.
- 16 contrôles des nouveautés : 16 réussis. Voix et écran allumé testés avec des simulations.
- Texte Max en 320, 375 et 390 px : aucun débordement.
- Rendu avec 365 nuits : environ 4 ms sur ordinateur.
- Hors connexion : l'app se rouvre avec le serveur coupé (Chrome).

## À faire sur iPhone
1. Ajouter à l'écran d'accueil et ouvrir en mode avion.
2. Écouter une histoire, écran allumé puis verrouillé.
3. Changer la taille du texte dans les réglages iPhone.
4. Parcourir l'accueil avec VoiceOver.
