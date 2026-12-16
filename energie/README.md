# Mission Énergie · STI2D

[Accès élèves](https://wp0.latelier22.fr/mission-energie/) avec un compte WordPress WP0. Aucun nouveau mot de passe à créer. Une équipe partageant un écran sauvegarde sur le compte connecté. Après le cours, utiliser Déconnexion, surtout sur les postes partagés.

Le laboratoire des mobilités, la halle des turbines, la terrasse solaire et la station orbitale forment quatre salles successives. Dans chaque salle, six postes proposent chacun une seule question. Quatre réponses correctes dans la salle ouvrent sa porte. Traversez-la pour entrer directement dans la suivante. La quatrième porte mène au cœur du complexe. Le carnet indique les questions restant à valider dans chaque salle. Trouver la porte secrète, obtenir 24 bonnes réponses, appuyer sur E à proximité puis franchir la porte pour terminer.

La touche E ouvre un poste proche. Le carnet (I) donne aussi accès aux questions de la salle, aux salles déjà atteintes et au retour à l’entrée si le personnage est coincé. Les deux postes laissés en attente restent obligatoires pour la victoire finale.

Les réponses libres utilisent des groupes d’expressions et des variantes, sans analyse linguistique complète. En cas de refus, reformuler en indiquant explicitement les notions physiques et les liens de cause à effet. Ne pas utiliser cette correction automatique seule pour une évaluation sommative.

## Sauvegarde et nouveaux niveaux

Le serveur charge WordPress à partir du dossier racine de WP0. L’identité provient de la session connectée, avec un nonce pour les écritures. Les métadonnées utilisateur privées `_mission_energie_v1_1` à `_mission_energie_v1_24` et `_mission_energie_v1_door_0` à `_mission_energie_v1_door_4` contiennent uniquement des indicateurs de réussite. La progression ne dépend ni du navigateur ni de la version déployée. Les réponses antérieures restent acquises. Les portes doivent être franchies dans l’ordre, même si les questions ont déjà été réussies. Conserver les identifiants des questions existantes et prévoir un autre préfixe pour chaque nouvelle mission. Les règles et les solutions restent dans le dossier serveur hors de la racine publique.

## Publication sur le VPS

À la racine du dépôt, exécuter `pnpm install --frozen-lockfile`, `php energie/tests/rules.php`, puis `pnpm build:energie` et `sudo bash energie/deploy.sh`. Le script installe uniquement la mission STI2D, bascule le lien `/var/www/mission-energie/current` entre les versions et conserve les releases. Le lien `/home/debian/wp0/mission-energie` pointe sur `current/www`. Ne pas publier directement le répertoire de développement. Le parcours SNT conserve sa compilation et son déploiement indépendants.

Le contenu reprend le questionnaire et les critères de validation fournis par l’enseignant. Les six réponses ouvertes peuvent être affinées dans `server/rules.php` avec des exemples anonymisés et les tests associés.
