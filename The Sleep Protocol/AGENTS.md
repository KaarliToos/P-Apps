# Règles pour reprendre THE Protocol Sleep Test 3
Lire d'abord docs/PROJECT_STATE.md.

- Ne modifier que ce dossier. Ne pas toucher aux autres apps du dépôt.
- Une seule source : index.html. Pas de build ni de dépendance.
- La version Claude = index.html sans les balises d'installation dans head, ni l'enregistrement de sw.js.
- Clé de sauvegarde : sleep_protocol_v1. Toute nouvelle donnée passe par load(), qui répare les anciennes copies. Ne jamais perdre une nuit.
- Textes en français, courts. Une seule Lumi par écran, dessin officiel inchangé, jamais d'accessoire sans accord.
- Récompenser l'action, jamais la qualité du sommeil. Pas de pay-to-win, de FOMO, ni de série punitive.
- Aucune promesse médicale. 13-17 ans : mode protecteur.
- Tailles de texte : calc(Npx*var(--fs,1)). Zones tactiles : 44 px.
- Changer VERSION dans sw.js à chaque version.
- Demander avant : production, dépense, suppression, migration, données personnelles.

## Validation
Il n'y a ni lint, ni types, ni build. Tests dans tests/ (Python, Playwright, Chrome). Ils attendent sleep.html, axe-core et la police Fredoka dans le dossier courant.
- audit.py sleep.html, ecrans.py, 31jours.py, lot1.py, lot2.py : après chaque lot.
- parcours.py sleep.html GRAINE NOMBRE : 200 après un petit changement, 1000 avant une livraison.
- economie.py sleep.html sortie.json : si les gains changent.

## Commandes de conversation
AUDIT, RESEARCH, EVOLVE, DESIGN, MOBILE, WEB, GAME, LUMI, SIMULATE, TEST, CRITIC, FOUNDER, RELEASE, CONTINUE.
CONTINUE = lire PROJECT_STATE.md et faire la prochaine action.
