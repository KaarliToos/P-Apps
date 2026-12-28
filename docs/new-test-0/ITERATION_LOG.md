# Journal — lot 1 (28.12.2026, v32 → v33)
| # | Problème constaté | Solution retenue | Vérifié |
|---|---|---|---|
| 1 | Fredoka déclarée mais jamais chargée : police système affichée | Police intégrée au fichier (33 Ko, latin + hongrois) | Oui |
| 2 | « Effacer mes données » laissait la plupart des données (âge, habitudes, progression…) | Tout est supprimé, photos comprises, avec « Exporter d'abord » | Oui |
| 3 | Sauvegarde impossible = perte silencieuse | Message visible et bouton Exporter | Oui |
| 4 | Import mal contrôlé, et il mélangeait anciennes et nouvelles données | Contrôle avant écriture, remplacement complet, retour arrière | Oui |
| 5 | Pas installable, pas d'accès hors connexion | Manifest, icône Lumi, cache, annonce de mise à jour | Oui, dans Chrome |
| 6 | Fenêtres : fond lisible par VoiceOver, focus perdu | Fond inactif, titre annoncé, focus rendu | Oui, structure seulement |
| 7 | Texte de taille fixe, champs sous 16 px (zoom iOS) | Réglage Auto / A / A+ / A++, champs à 16 px | Oui, sauf « Auto » : Safari seulement |
| 8 | Contrastes et rôles : 47 défauts axe-core | Corrigés sans changer la palette | 0 défaut sur les pages testées |
| 9 | « Niv. 7 » en haut, « Niv. 31 » dans le Shop | Même niveau partout ; paliers affichés en XP, seuils inchangés | Oui |
| 10 | Crayon flottant posé sur des boutons ; signature impossible sans maintenir | Bouton en bas de page ; lien « signer en un toucher » | Oui |

Méthode : v33 ajoute un module isolé en fin de fichier. Aucune fonction supprimée. L'interrupteur « Vibration » est masqué là où le navigateur ne vibre pas (Safari).
Retour arrière : branche `backup/new-test-0-v32`.
