# QUALITY SCORE / 1000 (évaluation interne — aucun vrai utilisateur, aucun vrai iPhone)

Grille : chaque domaine sur 100 = 4 critères × 25. Un critère « non testé » ne peut pas dépasser 12/25.

| Domaine | Grille (4 × 25) | v33+Lot 2 | v34 | v35 | Preuves v34 | Preuves v35 | Confiance |
|---|---|---|---|---|---|---|---|
| 1. Utilité réelle | aide concrète le 1er jour · usage quotidien · outils utiles · lien avec la vie réelle | 60 | 62 | 64 | 3 anneaux, to-do, jeûne, pomodoro ; + moments (plans si-alors). Outils verrouillés au début | + une action adaptée à l'énergie, bilan du soir. Aide réelle non prouvée | moyenne |
| 2. UX | 1re action rapide · clarté · peu d'erreurs · cohérence | 58 | 60 | 66 | ~11 écrans avant la 1re action ; bug de la carte des anneaux corrigé | + mode Découvrir : 903 px au lieu de 3 090. Toujours ~11 écrans avant la 1re action | moyenne |
| 3. Direction artistique | identité · cohérence · lisibilité · émotion | 68 | 68 | 68 | Fredoka, contours, Lumi ; accueil chargé | inchangé | moyenne |
| 4. Mobile | iPhone (safe areas, clavier) · installable / hors ligne · tailles 320–430 · gestes / haptique | 66 | 68 | 68 | 320 px corrigé ; haptique iOS 18 non testée sur appareil | 8 tailles d'écran ✓, mais aucun vrai iPhone | faible (pas d'iPhone) |
| 5. Web / ordinateur | mise en page large · clavier · tablette · stats | 40 | 40 | 56 | À 1 440 px : colonne de téléphone au centre | + 2 colonnes, touches 1 à 5. Pas de vraies vues larges | moyenne |
| 6. Gamification | sens réel · progression longue · zéro punition · économie saine | 62 | 62 | 65 | Riche, non punitive ; 3 monnaies (Q4) ; économie non simulée | + simulation 1 an. Plus rien à débloquer après 3 000 XP ; 3 monnaies | moyenne |
| 7. Intelligence | adaptation · mémoire · pertinence · contrôle | 35 | 38 | 52 | Lumi = phrases prêtes + petite adaptation ; moments ajoutés | + énergie, obstacles, retour, mémoire contrôlable. Règles locales, pas d'IA | haute |
| 8. Performance & stabilité | erreurs · robustesse · vitesse · taille | 72 | 72 | 73 | 0 problème sur 2 905 actions (80 sessions) + 16 000 (v33) ; 2,1 Mo | + bug « Agencer » corrigé, 937 jours simulés. Toujours 2,1 Mo | moyenne |
| 9. Sécurité & confidentialité | données locales · export / effacement · injection · chiffrement | 66 | 66 | 68 | Effacement réel, import vérifié, 0 XSS sur saisies piégées ; pas de chiffrement | + mémoire effaçable, PILLZ réservé aux adultes | moyenne |
| 10. Accessibilité | contrastes · VoiceOver · taille du texte · cibles 44 px | 66 | 66 | 66 | axe-core 0 défaut (v33) ; VoiceOver réel non testé | 0 défaut axe-core. VoiceOver réel non testé | faible |
| **Total** | | **593** | **602** | **646** | | | faible |

**Bloquant actuel :** aucun problème critique trouvé. Risque principal : données seulement dans le navigateur (export manuel).


**À savoir :** note que l'IA se donne à elle-même. Avec une grille plus dure (0 sur 25 pour tout ce qui demande de vraies personnes ou un vrai téléphone, donc 75 maximum par domaine), la v35 est à 520 et la version de départ à 410. Aucune des deux ne remplace 5 vrais testeurs.
