# QUALITY SCORE / 1000 (évaluation interne — aucun vrai utilisateur, aucun vrai iPhone)

Grille : chaque domaine sur 100 = 4 critères × 25. Un critère « non testé » ne peut pas dépasser 12/25.

| Domaine | Grille (4 × 25) | v33+Lot 2 | v34 | Preuves | Confiance |
|---|---|---|---|---|---|
| 1. Utilité réelle | aide concrète le 1er jour · usage quotidien · outils utiles · lien avec la vie réelle | 60 | 62 | 3 anneaux, to-do, jeûne, pomodoro ; + moments (plans si-alors). Outils verrouillés au début | moyenne |
| 2. UX | 1re action rapide · clarté · peu d'erreurs · cohérence | 58 | 60 | ~11 écrans avant la 1re action ; bug de la carte des anneaux corrigé | moyenne |
| 3. Direction artistique | identité · cohérence · lisibilité · émotion | 68 | 68 | Fredoka, contours, Lumi ; accueil chargé | moyenne |
| 4. Mobile | iPhone (safe areas, clavier) · installable / hors ligne · tailles 320–430 · gestes / haptique | 66 | 68 | 320 px corrigé ; haptique iOS 18 non testée sur appareil | faible (pas d'iPhone) |
| 5. Web / ordinateur | mise en page large · clavier · tablette · stats | 40 | 40 | À 1 440 px : colonne de téléphone au centre | moyenne |
| 6. Gamification | sens réel · progression longue · zéro punition · économie saine | 62 | 62 | Riche, non punitive ; 3 monnaies (Q4) ; économie non simulée | moyenne |
| 7. Intelligence | adaptation · mémoire · pertinence · contrôle | 35 | 38 | Lumi = phrases prêtes + petite adaptation ; moments ajoutés | haute |
| 8. Performance & stabilité | erreurs · robustesse · vitesse · taille | 72 | 72 | 0 problème sur 2 905 actions (80 sessions) + 16 000 (v33) ; 2,1 Mo | moyenne |
| 9. Sécurité & confidentialité | données locales · export / effacement · injection · chiffrement | 66 | 66 | Effacement réel, import vérifié, 0 XSS sur saisies piégées ; pas de chiffrement | moyenne |
| 10. Accessibilité | contrastes · VoiceOver · taille du texte · cibles 44 px | 66 | 66 | axe-core 0 défaut (v33) ; VoiceOver réel non testé | faible |
| **Total** | | **593** | **602** | | |

**Bloquant actuel :** aucun problème critique trouvé. Risque principal : données seulement dans le navigateur (export manuel).
