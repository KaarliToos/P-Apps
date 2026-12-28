# ITERATION LOG — New Test 0

Format par cycle : problème → solutions envisagées → choix → test → résultat.

## Lot 1 · cycles 1–5 (fait avant le 28/12 13:30, trouvé dans le code, pas encore poussé sur GitHub)
- Police Fredoka intégrée dans le fichier (plus besoin d'internet).
- Icône iPhone (apple-touch-icon) + manifeste.
- Stockage protégé : `navigator.storage.persist()` au premier toucher (Safari peut vider le stockage d'un site peu visité).
- Sauvegarde complète : Profil → « Mes données » → code `UNLOCK1.…` à copier / restaurer (sauvegarde automatique avant restauration).
- Zones tactiles ≥ 44 px sur les petits boutons, textes jamais sous 11 px.

## Lot 2 · cycles 6–10 (28/12/2026)
**Audit avant :** chargement 0,5 s en local, 52 scripts, 2,1 Mo, aucune erreur JS sur le parcours complet.

- **Cycle 6 · zoom iPhone.** Problème : le champ de sauvegarde du Lot 1 est en 13 px → Safari zoome la page quand on le touche. Solutions : agrandir ce champ seulement / règle générale iOS. Choix : règle générale limitée à iOS (`@supports (-webkit-touch-callout:none)`) → tous les champs ≥ 16 px sur iPhone, rien ne change ailleurs. + zone tactile 44 px pour « Autre conseil ›» (17 px de haut).
- **Cycle 7 · haptique.** Problème : 35 vibrations dans l'app, mais Safari iOS n'a pas `navigator.vibrate` → rien ne vibrait sur iPhone. Choix : sur iOS 18+, un interrupteur natif invisible (`<input switch>`) donne un « tic » ; on l'active quand l'app demande une vibration, pendant un geste. Limite : pas de vibration hors geste (ex. fin de pomodoro écran éteint).
- **Cycle 8 · barre d'état.** Ajout de `theme-color` qui suit le thème (crème / bleu nuit) ; style de barre d'état ajusté en sombre.
- **Cycle 9 · hors connexion (Vercel).** `sw.js` : réseau d'abord (toujours la dernière version), copie gardée pour ouvrir l'app sans connexion depuis l'écran d'accueil. Inactif dans l'aperçu Claude.
- **Cycle 10 · test automatique + docs.** `tests/smoke.mjs` : premier lancement complet, puis tous les onglets à 360/390/430 px, clair et sombre, tout verrouillé et tout débloqué ; vérifie erreurs JS, débordement horizontal, champs < 16 px, données gardées, barre d'état. 9 docs créés.

**Résultat :** test automatique ✓ sur la nouvelle version (l'ancienne échoue seulement sur la barre d'état). Non vérifié sur iPhone réel : haptique et hors connexion à tester par Charles.

## Lot 3 · cycles 11–13 (28/12/2026) — moteur X10000
- **Cycle 11 · Virtual User Lab.** `tests/virtual_users.mjs` : 7 profils (pressé, explorateur, nuit, petit écran 320, grand iPhone, tablette, bureau), gestes au hasard mais **rejouables par graine**, actions destructives exclues. Signale : erreurs JS, blocages, débordements, zones < 24 px. Résultat réel sur main : 21 utilisateurs, 1 025 gestes, 0 erreur JS, **1 blocage**, **2 débordements**, points de l'accueil à 9 px.
- **Cycle 12 · corrections.** (a) Blocage : sur 375×667, « Mon chemin » fait défiler la fenêtre et la croix ✕ sortait de l'écran (−171 px) → titre + croix collés en haut de toutes les fenêtres. (b) Message de gain : il collait les textes (« +1 LCQuête terminéeTon aventure… ») car il lisait le texte d'un élément caché → lit seulement la ligne principale ; les messages ne dépassent plus l'écran (débordait de 67 px de chaque côté). (c) Points de l'accueil : zone 9 → 33 px de haut.
- **Cycle 13 · vérification.** Même graine #7 : avant bloqué après 26 gestes, après 50/50. 28 utilisateurs / 1 399 gestes : 0 erreur, 0 blocage, 0 débordement. Smoke ✓. 8 tailles du brief capturées (`tests/baseline.py`) : 0 débordement, 0 erreur.
