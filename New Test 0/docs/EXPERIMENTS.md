# EXPERIMENTS

## E1 · Moments « Quand… » pour les 3 actions (lancée en v34)
- **Problème :** on choisit 3 actions, mais rien ne dit quand les faire.
- **Hypothèse :** avec un moment choisi, plus d'actions cochées par jour.
- **Population :** utilisateurs avec 3 actions (tous après l'onboarding).
- **Mesure de référence :** moyenne d'actions cochées / jour sur 14 jours, sans moment (données locales `protocol_prog_v1.done`).
- **Réussite :** +15 % d'actions cochées chez ceux qui ont choisi au moins un moment, après 14 jours.
- **Risques :** un bouton de plus sur l'accueil (charge) ; moments rigides.
- **Coût :** nul (local).
- **Abandon :** < 10 % des utilisateurs choisissent un moment après 14 jours, ou aucune différence.
- **Limite :** pas de données réelles collectées (tout reste sur le téléphone) → mesure seulement chez Charles / testeurs volontaires, ou outil de mesure anonyme à décider (Q « données »).

## E2 · Semaines actives au lieu de séries (proposée)
Inspirée de R2. Variante A : série actuelle · B : « 4 jours sur 7 » · C : calendrier sans chiffre. À tester d'abord dans le studio, puis chez Charles.
