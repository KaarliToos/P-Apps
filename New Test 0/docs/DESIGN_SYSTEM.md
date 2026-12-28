# DESIGN SYSTEM — THE Protocol

- **Police :** Fredoka (intégrée). 700 titres/boutons, 500 texte. Jamais < 11 px ; champs ≥ 16 px sur iPhone.
- **Couleurs :** crème #F7F2E8 (fond) · bleu nuit #19163D (texte, contours) · jaune #FFDA43 (action principale) · rose #FF80B3 (Lumi) · bleu #4D8FEB · vert #2ECC8A · violet #7C59D1 · rouge #FF5C6C.
- **Cartes :** fond blanc/crème, contour bleu nuit 2–3 px, ombre portée pleine (0 3–4 px), coins 14–22 px.
- **Boutons :** ≥ 44 px de haut (Apple HIG), contour épais + ombre, état appuyé = descend de 1–2 px.
- **Lumi :** une seule fois par écran ; rose, couronne ; bienveillante, jamais culpabilisante.
- **Barre du bas :** Accueil · Outils · Shop · Roue · Profil (onglets verrouillés grisés avec cadenas).
- **Thème sombre :** fond #19163D, barre d'état assortie (Lot 2). Clair par défaut, « Auto » disponible dans Réglages.
- **Mouvement :** respecte « Réduire les animations » (26 règles `prefers-reduced-motion`).

## Ajouts v34
- **Chips de choix** (moments) : 44 px de haut, contour 2 px, sélection = jaune #FFDA43 + ombre 2 px.
- **Lien d'action secondaire** dans une carte : bouton pointillé pleine largeur (`.x1plan`), jamais au-dessus d'un autre bouton.
- **Zones tactiles agrandies** (`::after` inset −7 px) : le bouton doit être `position:relative`, sinon la zone s'étale sur le parent.
- **Badge SIMULATION** violet #7C59D1 quand l'app tourne dans le studio.

## Ajouts v35
- **Carte Lumi du jour** : une question, 3 réponses de même taille, un seul bouton jaune. Se replie en une ligne une fois faite.
- **Ordinateur ≥ 1 000 px** : 2 colonnes, une seule en mode Découvrir.
