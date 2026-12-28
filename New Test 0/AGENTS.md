# AGENTS.md — New Test 0 (THE Protocol · UNLOCK You)

Lis ceci avant de toucher à l'app. Puis lis `docs/PROJECT_STATE.md`.

## Règles
- Ne jamais repartir de zéro. `index.html` = 1 fichier, ~52 scripts qui se surchargent : **ajouter un module isolé** (`<style id="lotN-css">`, `<script>` en fin de body) plutôt que réécrire.
- Toujours repartir de la **dernière version** : `main` sur GitHub + version live de l'artifact « New Test0 ». Plusieurs sessions travaillent en parallèle : vérifier avant d'écrire.
- Jamais de push direct sur `main` ni de mise en production sans l'accord de Charles. Travailler sur une branche `dev/…` + PR.
- Jamais de secrets dans le code. Aucune donnée réelle supprimée. Les tests tournent dans un navigateur neuf.
- Ne jamais dire « testé sur iPhone » si c'était un navigateur émulé.
- Demander avant : migration, suppression importante, dépense, modèle économique, données personnelles, production.

## Tester
```
python3 -m http.server 8765            # dans ce dossier
node tests/smoke.mjs                   # parcours complet + onglets
node tests/virtual_users.mjs URL 21 50 # 21 utilisateurs virtuels, 50 gestes chacun
SEED=7 SHOT=1 node tests/virtual_users.mjs   # rejouer l'utilisateur n°7 + captures
python3 tests/baseline.py              # captures aux 8 tailles du brief
```
(Playwright Node : `npm i playwright` ailleurs puis lien `node_modules`, non commité.)

## Docs
`docs/PROJECT_STATE.md` (où on en est) · `ROADMAP` · `QUESTIONS_FOR_FOUNDER` · `BUGS` · `ITERATION_LOG` · `TEST_REPORT` · `QUALITY_SCORE` · `RESEARCH_DATABASE` · `CHANGELOG`.
