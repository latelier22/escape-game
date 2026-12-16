# Mission Énergie · STI2D

[Accès élèves](https://wp0.latelier22.fr/mission-energie/) avec un compte WordPress WP0. Aucun nouveau mot de passe à créer. Une équipe partageant un écran sauvegarde sur le compte connecté. Après le cours, utiliser Déconnexion, surtout sur les postes partagés.

Le laboratoire des mobilités, la halle des turbines, la terrasse solaire et la station orbitale forment quatre salles successives. Dans chaque salle, six postes proposent chacun une seule question. Quatre réponses correctes dans la salle ouvrent sa porte. Traversez-la pour entrer directement dans la suivante. La quatrième porte mène au cœur du complexe. Le carnet indique les questions restant à valider dans chaque salle. Trouver la porte secrète, obtenir 24 bonnes réponses, appuyer sur E à proximité puis franchir la porte pour terminer.

La touche E ouvre un poste proche. Le carnet (I) donne aussi accès aux questions de la salle, aux salles déjà atteintes et au retour à l’entrée si le personnage est coincé. Les deux postes laissés en attente restent obligatoires pour la victoire finale.

Les 24 questions proposent chacune quatre choix et une seule bonne réponse. Les six calculs présentent quatre résultats avec unités. Les solutions restent côté serveur.

## Sauvegarde et nouveaux niveaux

Le serveur charge WordPress à partir du dossier racine de WP0. L’identité provient de la session connectée, avec un nonce pour les écritures. Les métadonnées utilisateur privées `_mission_energie_v1_1` à `_mission_energie_v1_24` et `_mission_energie_v1_door_0` à `_mission_energie_v1_door_4` contiennent uniquement des indicateurs de réussite. La progression ne dépend ni du navigateur ni de la version déployée. Les réponses antérieures restent acquises. Les portes doivent être franchies dans l’ordre, même si les questions ont déjà été réussies. Conserver les identifiants des questions existantes et prévoir un autre préfixe pour chaque nouvelle mission. Les règles et les solutions restent dans le dossier serveur hors de la racine publique.

## Messages privés de l’Atelier Web

Le bouton Messages est accessible aux comptes WP0 ayant le rôle élève et à admin0. Le professeur peut commencer une discussion en cherchant un élève par nom, identifiant ou classe. Les élèves peuvent écrire à admin0 depuis un QCM. Le jeu ne transmet pas leur réponse sélectionnée.

La table de l’Atelier Web conserve les échanges privés. Les 100 derniers messages de la conversation sont consultables dans le jeu. Les annonces collectives et les échanges avec d’autres enseignants restent dans l’Atelier Web. Les indicateurs de lecture sont propres à Mission Énergie. Une conversation ouverte est actualisée toutes les 6,5 secondes et le compteur des conversations non lues toutes les 30 secondes lorsque l’onglet est visible. Sans classe active, un élève peut échanger dans Mission Énergie mais l’Atelier Web peut lui masquer sa boîte.

## Publication sur le VPS

À la racine du dépôt, exécuter `pnpm install --frozen-lockfile`, `php energie/tests/rules.php`, puis `pnpm build:energie` et `sudo bash energie/deploy.sh`. Le script installe uniquement la mission STI2D, bascule le lien `/var/www/mission-energie/current` entre les versions et conserve les releases. Le lien `/home/debian/wp0/mission-energie` pointe sur `current/www`. Ne pas publier directement le répertoire de développement. Le parcours SNT conserve sa compilation et son déploiement indépendants.

Le contenu reprend le questionnaire et les critères de validation fournis par l’enseignant.

Pour tester la messagerie sans envoi réel après compilation, exécuter `CHROMIUM_PATH=/usr/bin/chromium bash energie/tests/mail/run.sh`. Le serveur local utilise des comptes fictifs et une base SQLite temporaire.
