# ITERATION LOG — New Test 0

## Lot 1 · cycles 1–5 (autre conversation, 28/12 matin)
Fredoka intégrée, icône iPhone, stockage protégé, carte « Mes données », zones tactiles.

## v33 · 10 corrections (autre conversation, branche `dev/new-test-0-v33`, 28/12 13h35–14h08)
Police sans Google, effacement complet des données, alerte si la sauvegarde échoue, import vérifié avec retour arrière, installable + hors connexion + annonce de mise à jour, fenêtres VoiceOver, taille du texte Auto/A/A+/A++, 47 défauts axe-core → 0, niveau cohérent, crayon déplacé.

## Lot 2 · cycles 6–10 (cette conversation, 28/12 14h)
Champs sans zoom iOS, haptique iOS 18+, barre d'état qui suit le thème de l'app, test `smoke.mjs`.
⚠️ Les deux conversations ont travaillé en même temps : fusion faite dans la v34.

## Lot 3 (autre conversation, publié dans l'artifact vers 16 h, pas sur GitHub)
Croix des fenêtres toujours visible (iPhone SE), points de l'accueil plus faciles à toucher, messages jamais plus larges que l'écran, texte des annonces corrigé. **Repris tel quel dans la v34.**

## X10000 · lot A (28/12 après-midi)
| Cycle | Problème | Choix | Vérifié |
|---|---|---|---|
| A1 | Deux versions concurrentes sur GitHub et l'artifact | Fusion : v33 comme base + Lot 2 en module ; `sw.js` de la v33 gardé, double enregistrement retiré ; haptique seulement iOS ≥ 18 (avant : l'interrupteur reste masqué comme dans la v33) | smoke ✓ |
| A2 | Pas de test de masse reproductible | `tests/lab.mjs` : 20 personas (débutant → fondateur), graines enregistrées, saisies piégées (XSS, emoji, 400 caractères, négatifs), absence de 30 jours simulée, hors connexion, 320 → 1440 px | 60 sessions, 2 327 actions, 0 problème |
| A3 | Les 3 actions du jour sans moment précis | « 🧭 Quand vas-tu les faire ? » : un moment par action (réveil, café, déjeuner, retour, coucher), affiché sous l'action. Base : plans « si-alors », 94 études, d ≈ 0,65 | clic, sauvegarde, rechargement ✓ |
| A4 | iPhone SE (320 px) : actions tassées à côté de l'anneau | Sous 350 px, les actions passent sous l'anneau | capture ✓ |
| A5 | **Bug** : toucher n'importe où dans la carte « 3 anneaux » ouvrait « Modifier mes anneaux » (zone tactile ::after du bouton ⚙ étalée sur toute la carte) | Le bouton redevient `position:relative` | `elementFromPoint` ✓ |
| A6 | Pas d'outil pour voir l'app sur plusieurs appareils sans toucher ses données | `studio.html` : appareils, profils fictifs, thème, langue, connexion, état du projet lu dans `docs/` ; bac à sable `?sandbox=` isolé (`NT0SBX_`) | ouvert dans le navigateur ✓ |

## X10000 · lots B, D, F (v35, conversation de la v33, 28/12 soir)
Développés en parallèle de la v34, puis reconstruits par-dessus elle. Le studio et les documents de la v34 sont gardés ; le deuxième studio que j'avais écrit est abandonné.

| Cycle | Problème | Choix | Vérifié |
|---|---|---|---|
| 7 | L'énergie du matin était notée mais ne servait à rien | Carte « Lumi du jour » : énergie → une seule action adaptée. Lit les moments « Quand… » de la v34 | robot ✓ |
| 8 | Le soir ne menait nulle part | Journée en un mot → ce qui a gêné → « Tu peux fermer l'app » ; un obstacle noté 3 fois en 14 jours change le conseil | robot ✓ |
| 9 | Mémoire de Lumi invisible | « Ce que Lumi retient » : voir, effacer un jour, tout effacer, couper | robot ✓ |
| 10 | Accueil trop long | Découvrir / Jouer / Maîtriser | 3 090 → 903 px |
| 11 | Colonne de téléphone sur ordinateur | 2 colonnes, touches 1 à 5 | 1 024 → 1 920 px ✓ |
| 12 | PILLZ visible quand l'âge est inconnu | Masqué partout sauf adulte (Shop, codes, récompenses, montée de niveau) | robot ✓ |
| 13 | **Bug** : en mode « Agencer », cocher une action ne comptait pas, sans rien dire | Changer de page termine ce mode | labo ✓ |
| 14 | Pas de test sur la durée | `tests/journeys.py` : 20 profils jour par jour, horloge simulée, 30 ou 365 jours | voir TEST_REPORT |
| 15 | Fusion avec la v34 | Règle iOS `max(16px,1em)` du Lot 2 retirée : elle ramenait les grands champs à 16 px (raisonné, pas vu dans Safari). Les champs restent à 16 px minimum grâce à la v33 | robot ✓ |
| 16 | Studio : pas d'heure ni de mode d'affichage, visite d'accueil par-dessus l'aperçu | Moment (matin / après-midi / soir), Affichage, visite déjà faite pour les profils connus | 11/11 |
