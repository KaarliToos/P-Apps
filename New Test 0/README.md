# New Test 0

Copie de l app THE Protocol « New Test0 » (artifact https://claude.ai/artifact/NnedcsLAqzQK2ait7kL1d4).
En ligne : https://new-test-0.vercel.app

- `index.html` — l'app (un seul fichier).
- `sw.js` — hors connexion sur la version installée.
- `docs/` — vision, roadmap, questions, journal des cycles, design system, bugs, tests, note qualité, changelog.
- `studio.html` — studio du fondateur : aperçu par appareil (données fictives à part) + état du projet.
- `AGENTS.md` — règles pour toute IA qui reprend le projet (lire `docs/PROJECT_STATE.md` d'abord).
- `tests/lab.mjs` — laboratoire : 20 profils, parcours au hasard reproductibles (graine).
- `tests/smoke.mjs` — test automatique (`node tests/smoke.mjs http://localhost:8765/index.html`, Playwright).
