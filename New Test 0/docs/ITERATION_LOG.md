# ITERATION_LOG (uniquement des cycles réellement faits)
- Cycle 1 — Audit : 51 scripts (1,7 Mo de JS), 56 blocs CSS (270 Ko), 611 surcharges de fonctions (PAGES.dashb ×21, ACT.doreset ×10, ACT.tab ×9), 0 erreur console, chargement 0,5 s (Chromium). Problèmes : police Fredoka jamais chargée (police système à la place), pas d'icône iPhone ni de manifeste, données seulement en local sans sauvegarde globale, 10/27 zones tactiles < 44 px, 4 systèmes d'intro empilés.
- Cycle 2 — Fredoka intégrée (500/600/700, latin + latin étendu pour le hongrois). Vérifié : 4 fichiers de police chargés.
- Cycle 3 — Icône Lumi d'écran d'accueil, mode plein écran iOS, manifeste.
- Cycle 4 — Stockage persistant demandé + carte « Mes données » (copier / restaurer, sauvegarde automatique avant restauration). Vérifié : aller-retour OK, clair et sombre.
- Cycle 5 — Zones tactiles agrandies sans changer le dessin, libellés du menu ≥ 11 px.
