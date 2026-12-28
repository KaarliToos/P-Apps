# Tests — v33 (28.12.2026)
Navigateur : Chrome, tailles 320, 390 et 430 px, toucher simulé. **Aucun test sur un vrai iPhone, ni dans Safari, ni avec VoiceOver.** Aucun testeur humain.

- Suite v33 : 26 contrôles sur 26 (premier lancement au doigt, reprise d'une sauvegarde de la version en ligne, code du Lot 1, fenêtres, A++, import cassé / vide / étranger / valide, stockage plein, effacement, hors connexion, mise à jour).
- 16 000 actions au hasard en 40 parties, FR / EN / HU, clair et sombre : 0 erreur, aucun « undefined » affiché.
- axe-core WCAG A et AA, 23 pages, clair et sombre : 47 défauts avant, 0 après. Les fenêtres n'ont pas toutes été analysées.
- Champ texte piégé (injection) : 0 exécution, testé sur v32.
- Démarrage de la v32, processeur ralenti 4 fois : 1,34 s. Pas remesuré sur la version fusionnée.

Scripts : `tests/new-test-0/`. Ils attendent un dossier `site/v33`, axe-core et Playwright.

## À faire sur l'iPhone
1. Ouvrir l'aperçu dans Safari, Partager, « Sur l'écran d'accueil ».
2. Mode avion, rouvrir l'app.
3. Réglages iOS, agrandir le texte, revenir dans l'app.
4. Écrire dans un champ : l'écran ne doit pas zoomer.
5. VoiceOver : ouvrir puis fermer Réglages.
6. Profil, Synchroniser, Exporter : la feuille de partage doit s'ouvrir.
