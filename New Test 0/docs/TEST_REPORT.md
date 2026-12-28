# TEST REPORT

## 28/12/2026 · Lot 2
- `node tests/smoke.mjs` (Chromium headless, mode mobile tactile) : **✓ tout bon**.
  - Premier lancement complet : Bienvenue → onboarding (prénom, âge, domaine, 3 actions, maintenir, 1re victoire) → accueil.
  - Onglets ouverts sans erreur JS ni débordement : 360, 390, 430 px clair, 390 px sombre (profil neuf : 2 onglets ouverts) ; 360 clair et 390 sombre tout débloqué (5 pages).
  - Données gardées (17 clés), barre d'état #F7F2E8.
- Même test sur la version d'avant : échoue seulement sur l'absence de `theme-color` (attendu).
- **Pas testé :** iPhone réel, Safari WebKit (seulement Chromium), VoiceOver, hors connexion réel sur Vercel, haptique. Ce sont des tests à faire par Charles (voir rapport).
- Aucun test utilisateur réel : les notes de QUALITY_SCORE sont une évaluation interne.

## Lot 3 — 28/12/2026 (Chromium émulé, pas d'iPhone réel)
| Test | Avant (main) | Après |
|---|---|---|
| Utilisateurs virtuels | 21 / 1 025 gestes : 0 erreur JS, 1 blocage, 2 débordements | 28 / 1 399 : 0 erreur, 0 blocage, 0 débordement |
| Graine #7 (375×667) | bloqué à 26 gestes | 50/50 |
| Smoke | ✓ | ✓ |
| 8 tailles du brief | — | 0 débordement, 0 erreur |
