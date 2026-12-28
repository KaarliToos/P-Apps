# PROJECT STATE — New Test 0 (à lire en premier à chaque session)

- **En ligne (main, artifact) :** v34 « X10000 · lot A ».
- **En attente d'accord :** v35 « X10000 · lots B, D, F », branche `dev/new-test-0-v35`, construite **sur** la v34 (rien retiré, sauf une règle CSS, voir BUGS). Pas en production, artifact non modifié.
- **Où :** artifact https://claude.ai/artifact/NnedcsLAqzQK2ait7kL1d4 · GitHub `KaarliToos/P-Apps` dossier `New Test 0/` · Vercel https://new-test-0.vercel.app · Studio https://new-test-0.vercel.app/studio.html
- **Dernier cycle terminé :** X10000 cycle 16 (voir ITERATION_LOG).
- **Validations de la v35 :** voir TEST_REPORT. Chrome seulement : ni vrai iPhone, ni Safari, ni VoiceOver, ni vrais utilisateurs. Pas de lint ni de typage (un seul fichier HTML).
- **Problèmes connus :** BUGS.md (données seulement dans le navigateur, 3 monnaies, plus rien à débloquer après 3 000 XP).
- **Décisions en attente :** FOUNDER_QUESTIONS.md (5 questions, aucune réponse) + « on met la v35 en ligne ? ».
- **Règle de travail :** UNE seule conversation modifie New Test 0 à la fois. Le 28/12, plusieurs ont reçu les mêmes consignes et ont refait le même travail. Avant tout : `git fetch`, lire ce fichier, comparer la version de l'artifact.
- **Prochaine action exacte :** si accord → PR vers `main`, puis artifact. Ensuite cycle 17 : en-tête sur une ligne (niveau + réglages), sans attendre les réponses.
