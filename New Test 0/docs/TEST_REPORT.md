# TEST REPORT

## v35 · 28/12/2026 (Chrome sans écran — **pas un vrai iPhone, pas Safari, pas VoiceOver, aucun vrai utilisateur**)
| Test | Résultat |
|---|---|
| Suite v35 : 1er lancement au doigt, sauvegarde venue de la v34, matin / soir / retour, mémoire, 3 affichages, PILLZ, imports, stockage plein, effacement, hors connexion, mise à jour, 375 → 1 920 px | 51 / 51 |
| Actions au hasard (même suite) | 12 000, 0 erreur |
| `tests/smoke.mjs` | ✓ |
| `tests/lab.mjs`, graines 1, 4 et 7 | 60 sessions, 2 286 actions, 0 problème |
| `tests/journeys.py 4 30` : 20 profils × 4, 30 jours simulés | 80 parcours, 1 877 jours joués, 0 problème |
| `tests/journeys.py 1 365 6,14,19` : 1 an, 3 profils | 937 jours joués, 0 problème |
| axe-core (WCAG A / AA), 23 pages, clair et sombre | 0 défaut |
| Studio (`tests/studio.py`) : heure, affichage, 5 appareils, vraies données intactes | 11 / 11 |

**Économie simulée** (XP selon le jour ; un seul parcours par profil sur 1 an) :
| Profil | J1 | J7 | J30 | J100 | J365 |
|---|---|---|---|---|---|
| Fidèle (départ 3 000 XP) | 3 020 | 3 335 | 4 105 | 5 945 | 11 140 (niveau 41) |
| Fondateur (départ 3 000 XP) | 3 030 | 3 175 | 3 690 | 5 225 | 11 870 (niveau 43) |

Pas d'emballement, mais tout est débloqué dès 3 000 XP. Les LumiCoins et les pièces n'ont pas été simulés.

**Limite :** ces robots cliquent, ils ne ressentent rien. Ils prouvent que l'app ne casse pas, pas qu'elle aide.

### Essayer la v35
- **Ordinateur :** aperçu Vercel de la branche `dev/new-test-0-v35` (connexion Vercel demandée), ajouter `/studio.html`.
- **iPhone :** même aperçu dans Safari. 1) Accueil → choisis ton énergie. 2) Réglages → Découvrir. 3) Reviens le soir → « Ta journée ? ». 4) Regarde si un gros champ de saisie s'affiche normalement et si l'écran ne zoome pas.
- L'aperçu a une adresse différente : tes données de l'app en ligne n'y sont pas, et n'y risquent rien.

## v34 · 28/12/2026 (Chromium headless, mode mobile tactile — **pas un vrai iPhone, pas Safari**)
| Test | Résultat |
|---|---|
| `tests/smoke.mjs` : 1er lancement complet + onglets à 360/390/430, clair/sombre, verrouillé/tout débloqué | ✓ tout bon |
| `tests/lab.mjs` graines 1, 2, 3 : 80 sessions (graines 1–4), 20 personas, 2 905 actions au hasard, saisies piégées, absence 12 / 30 j, hors connexion, 320 → 1 440 px | 0 erreur JS, 0 XSS, 0 écran bloqué, 0 débordement, 0 perte au rechargement |
| Moments « Quand… » : choisir, fermer, recharger | ✓ gardé |
| Carte des anneaux : ce qui est sous le doigt | ✓ le bon bouton |
| Captures 320 / 390 / 768 / 1 440 | 320 corrigé ; 1 440 = colonne étroite (connu) |
| Studio : ouverture, profils, bac à sable | ✓ dans Chromium |
Pas de lint / typage : pas d'outillage dans ce projet (fichier HTML unique).

## v33 (autre conversation)
26/26 contrôles, 16 000 actions, axe-core 47 → 0 défaut. Scripts dans `tests/new-test-0/` (racine du dépôt).

## Tester sur ton iPhone (2 min)
1. Safari → https://new-test-0.vercel.app → Partager → « Sur l'écran d'accueil ».
2. Ouvre l'app depuis l'icône. Mode avion → ferme → rouvre : elle doit s'ouvrir.
3. Accueil → « 🧭 Quand vas-tu les faire ? » → choisis un moment → il s'affiche sous l'action.
4. Touche le blanc de la carte des anneaux : rien ne doit s'ouvrir.
5. Touche un champ (ex. Profil → Mes données) : l'écran ne doit pas zoomer.
6. Réglages iOS → Accessibilité → texte plus grand → reviens : le texte suit (réglage « Auto »).

## Tester sur ordinateur
https://new-test-0.vercel.app/studio.html → choisis l'appareil, le profil, clair/sombre, la connexion. Les données du studio sont à part.
