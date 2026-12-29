# Journal des cycles
## Lot 1, 28/12/2026
| Cycle | Problème trouvé | Choix | Preuve |
|---|---|---|---|
| 1 | Une sauvegarde abîmée bloquait l'app ou effaçait tout | Lecture qui répare, copie de secours gardée | 3 sauvegardes abîmées ouvertes sans erreur |
| 2 | Les nuits ne vivent que dans un navigateur, sans rappel | Rappel de copie dès 7 nuits, alerte si rien ne s'enregistre, restauration confirmée avec ancienne copie | tests lot 1 |
| 3 | Clavier et VoiceOver sortaient des fenêtres et perdaient leur place | Focus gardé, fond bloqué, titres et noms | 12 tabulations restent dans la fenêtre |
| 4 | Textes trop pâles ou petits, boutons sous 44 px | Couleurs, tailles et zones agrandies | axe : 4 types de défauts, puis 0 |
| 5 | Le texte ne suivait pas la taille choisie | Réglage Auto, Normal, Grand, Max. Auto suit iPhone | 320, 375 et 390 px sans débordement en Max |
| 6 | Lumi disait la même chose à tout le monde | Message selon l'heure et la dernière nuit (règles locales) | messages différents vérifiés |
| 7 | Histoires seulement à lire, écran qui s'éteint | Voix du téléphone, écran allumé pendant respiration et scan | simulé, à vérifier sur iPhone |
| 8 | Pas installable, rien sans réseau | Icône, manifeste, mode hors connexion (version web seulement) | rouverte serveur coupé dans Chrome |

## Lot 2, 28/12/2026
| Cycle | Problème trouvé | Choix | Preuve |
|---|---|---|---|
| 9 | Mal dormir rapportait moins, et il fallait de mauvaises nuits pour finir le bestiaire | Gain fixe, poses indépendantes | EXPERIMENTS.md, E1 |
| 10 | Une seule expérience pour tout le monde | Simple, Jeu, Expert | lot2.py |
| 11 | Retour après une absence sans un mot | Accueil doux, on reprend au même jour | lot2.py |
| 12 | Safari peut effacer les données d'un site peu visité | Guide « écran d'accueil », version web | affichage non testé sur iPhone |
| 13 | Ordinateur : colonne étroite de téléphone | Menu à gauche, deux colonnes, Alt+1 à 4 | 144 écrans |
| 14 | Les chiffres peuvent stresser | Phrase sur le ressenti, détails et export en Expert | lot2.py |

## Lot 3, 29/12/2026 (demande du fondateur)
| Cycle | Problème | Choix | Preuve |
|---|---|---|---|
| 15 | L'app s'ouvrait en mode nuit | Clair par défaut, nuit au choix | lot3.py |
| 16 | Carte, poussière, bestiaire, quêtes, lanterne : personne ne comprend | Retirés. Niveaux, récompenses utiles (histoires, sons), semaine, 10 badges | lot3.py |
| 17 | Longue liste de nuits | Calendrier du mois, un visage par nuit (idée de Daylio) | lot3.py |

Bug trouvé par le simulateur (graine 3148) et corrigé : « Corriger ma nuit » sur une page ouverte depuis la veille.
