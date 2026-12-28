# AGENTS.md — New Test 0 (THE Protocol · UNLOCK You)

Instructions permanentes pour toute IA qui reprend ce dossier.

1. **Lire d'abord** `docs/PROJECT_STATE.md`, puis `docs/IMPLEMENTATION_RULES.md`.
2. **Une seule conversation à la fois** sur New Test 0. Avant de modifier : `git fetch` (branches `dev/new-test-0-*`), et vérifier que l'artifact n'a pas changé depuis la dernière version notée.
3. **Ne jamais toucher** : THE Protocol 3, To Work, To Test, New Test 1, The Sleep Protocol, les branches `backup/*`.
4. **Ajouter, ne pas réécrire** : chaque amélioration = un module isolé (`<style id>` + `<script id>`) ajouté avant `</body>`. Pas de suppression de fonction sans accord.
5. **Valider** avant chaque checkpoint :
   ```
   python3 -m http.server 8765 &            # dans New Test 0/
   node tests/smoke.mjs http://localhost:8765/index.html
   node tests/lab.mjs http://localhost:8765/index.html 20 40 <graine>
   ```
   Sur la durée (Python + Playwright, dans `tests/`) : `python3 journeys.py 4 30`, puis `python3 studio.py`.
   (Playwright requis : `npm i playwright`.)
6. **Publier** : branche → PR → squash merge sur `main` (Vercel `new-test-0` se met à jour), puis artifact New Test0. Pas de production ailleurs sans accord.
7. **Données** : préfixe `NEWTEST__` (vraies données), `NT0SBX_*` (studio). Ne jamais effacer de vraies données.
8. **Règles produit** : pas de pay-to-win, pas de loot box payante, pas de FOMO, pas de série punitive, pas de récompense juste pour ouvrir l'app, Lumi ne fane jamais, mode protégé ado / âge inconnu, aucun diagnostic médical.
9. **Rapport** au fondateur en français, court et simple.

Modes de conversation : AUDIT · RESEARCH · EVOLVE · DESIGN · MOBILE · WEB · GAME · LUMI · SIMULATE · TEST · CRITIC · FOUNDER · RELEASE · CONTINUE (définis dans `docs/IMPLEMENTATION_RULES.md`).
