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
