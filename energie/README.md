# Mission Énergie · STI2D

[Accès élèves](https://wp0.latelier22.fr/mission-energie/) avec un compte WordPress WP0. Aucun nouveau mot de passe à créer. Une équipe partageant un écran sauvegarde sur le compte connecté. Après le cours, utiliser Déconnexion, surtout sur les postes partagés.

Le laboratoire des mobilités, la halle des turbines, la terrasse solaire et la station orbitale forment quatre salles successives. Dans chaque salle, six postes proposent chacun une seule question. Quatre réponses correctes dans la salle ouvrent sa porte. Traversez-la pour entrer directement dans la suivante. La quatrième porte mène au cœur du complexe. Le carnet indique les questions restant à valider dans chaque salle. Trouver la porte secrète, obtenir 24 bonnes réponses, appuyer sur E à proximité puis franchir la porte pour terminer.

La touche E ouvre un poste proche. Le carnet (I) donne aussi accès aux questions de la salle, aux salles déjà atteintes et au retour à l’entrée si le personnage est coincé. Les deux postes laissés en attente restent obligatoires pour la victoire finale.

Les 24 questions proposent chacune quatre choix et une seule bonne réponse. Les six calculs présentent quatre résultats avec unités. Les solutions restent côté serveur.

## Sauvegarde et nouveaux niveaux

Le serveur charge WordPress à partir du dossier racine de WP0. L’identité provient de la session connectée, avec un nonce pour les écritures. Les métadonnées utilisateur privées `_mission_energie_v1_1` à `_mission_energie_v1_24` et `_mission_energie_v1_door_0` à `_mission_energie_v1_door_4` contiennent uniquement des indicateurs de réussite. La progression ne dépend ni du navigateur ni de la version déployée. Les réponses antérieures restent acquises. Les portes doivent être franchies dans l’ordre, même si les questions ont déjà été réussies. Conserver les identifiants des questions existantes et prévoir un autre préfixe pour chaque nouvelle mission. Les règles et les solutions restent dans le dossier serveur hors de la racine publique.

## Messages privés de l’Atelier Web

Le bouton Messages est accessible aux comptes WP0 ayant le rôle élève et à admin0. Le professeur peut commencer une discussion en cherchant un élève par nom, identifiant ou classe. Les élèves peuvent écrire à admin0 depuis un QCM. Le jeu ne transmet pas leur réponse sélectionnée.

La table de l’Atelier Web conserve les échanges privés. Les 100 derniers messages de la conversation sont consultables dans le jeu. Dans Messages, admin0 peut sélectionner Tous les élèves. La confirmation indique le nombre de comptes WP0 ayant le rôle élève, toutes classes confondues, même sans classe associée. Une recherche ne réduit pas la diffusion. Chaque destinataire reçoit une copie individuelle et répond en privé. Les annonces de classe et les échanges avec d’autres enseignants restent dans l’Atelier Web. Les indicateurs de lecture sont propres à Mission Énergie. Une conversation ouverte est actualisée toutes les 6,5 secondes et le compteur des conversations non lues toutes les 30 secondes lorsque l’onglet est visible. Sans classe active, un élève peut échanger dans Mission Énergie mais l’Atelier Web peut lui masquer sa boîte.

## Défis des gagnants

Depuis l’accueil, admin0 peut choisir **Tester la salle des défis** sans prérequis. Le mode test ne modifie ni les réponses ni les portes du compte. Les brouillons restent privés. Publier ou retirer un défi agit sur le catalogue réel. **Quitter le test** ramène à l’accueil.

Après les 24 validations et le franchissement de la porte secrète, **Accéder aux défis des gagnants** ouvre directement les défis dans la dernière pièce. Si la porte secrète reste à franchir, **Trouver la porte secrète** ouvre le cœur du complexe. Le carnet (I) donne un indice. Si une porte précédente manque, **Reprendre** permet de la traverser sans refaire les QCM. Le bouton Créer un défi propose un prompt à copier dans l’IA de son choix. Aucun service d’IA n’est appelé automatiquement. Ne transmettre aucune donnée personnelle.

Importer un fichier JSON UTF-8 de 100 Ko maximum contenant un objet avec les clés `titre`, `theme` et `questions`. Chaque question comporte `texte`, `choix` (quatre textes distincts), `reponse` (A, B, C ou D) et `explication`. Le prompt demande six questions. Le jeu en accepte de 1 à 20. Le serveur vérifie la structure, sans vérifier l’exactitude pédagogique. Le créateur doit terminer le test, relire les corrections et confirmer la publication. Un corrigé erroné peut être remplacé en supprimant le brouillon puis en important le fichier corrigé.

Dans Mes QCM, l’élève retrouve ses brouillons et peut supprimer ses propres défis. Les défis publiés sont jouables par les autres gagnants. Les noms des créateurs ne sont pas affichés. Admin0 peut retirer un défi via Gérer les défis à l’accueil. Les brouillons, les publications et les meilleurs scores sont conservés dans `/var/www/mission-energie/shared/challenges.sqlite`, hors des releases. Le jeu et les messages restent liés à WordPress.

## Publication sur le VPS

À la racine du dépôt, exécuter `pnpm install --frozen-lockfile`, `php energie/tests/rules.php`, puis `pnpm build:energie` et `sudo bash energie/deploy.sh`. Le script installe uniquement la mission STI2D, bascule le lien `/var/www/mission-energie/current` entre les versions et conserve les releases. Les anciens fichiers JS et CSS restent disponibles pour les onglets ouverts. Une actualisation charge les nouveautés sans réinitialiser la progression. Le lien `/home/debian/wp0/mission-energie` pointe sur `current/www`. Ne pas publier directement le répertoire de développement. Le parcours SNT conserve sa compilation et son déploiement indépendants.

Le contenu reprend le questionnaire et les critères de validation fournis par l’enseignant.

Pour tester la messagerie sans envoi réel après compilation, exécuter `CHROMIUM_PATH=/usr/bin/chromium bash energie/tests/mail/run.sh`. Le serveur local utilise des comptes fictifs et une base SQLite temporaire.

### Épreuve finale des gagnants

Dans **Défis publiés**, chaque tentative tire une question par QCM public d’élève, y compris les siens. Les QCM d’admin0 sont exclus. Un nouveau défi rejoint le prochain tirage. Si un défi du tirage est retiré, il faut relancer l’épreuve. Le serveur vérifie le tirage signé pour le compte WP0 et affiche le corrigé une fois toutes les réponses saisies. Seul le dernier résultat terminé est conservé dans la table SQLite final_results. Cette épreuve facultative ne modifie pas la progression des quatre salles.

## Mission 2 — Blackout · premier chapitre

Accès depuis l’accueil ou https://wp0.latelier22.fr/mission-energie/#blackout après victoire, avec accès direct pour admin0. Le chapitre est facultatif. En vue subjective, avancer avec ZQSD ou les flèches et tourner avec le clic maintenu. E récupère la lampe ou active la console proche, F bascule le faisceau et R replace au dernier objectif de la tentative. La lampe est sans limite d’autonomie. Le balisage reste visible. Deux QCM à choix unique commandent le rétablissement du courant puis la liaison radio.

Blackout.tsx gère les objectifs et les questions. BlackoutWorld.tsx contient le parcours 3D continu avec déplacements contraints au sol et collisions géométriques propres au chapitre. Le moteur commun de la première mission reste inchangé. Le serveur vérifie les prérequis, le nonce et les réponses dans server/blackout.php. Les trois jalons WP0 sont _mission_blackout_v1_0 à _mission_blackout_v1_2. Rejouer ne supprime aucun acquis. La position et l’état du faisceau sont temporaires. Après compilation, lancer le test autonome avec `CHROMIUM_PATH=/usr/bin/chromium bash energie/tests/mail/run.sh blackout.cjs` depuis la racine.

### Chapitre 2 · Le barrage

Après le relais, cliquer sur **Chapitre 2 · Le barrage** depuis l’écran de réussite ou l’accueil de Blackout. Le bois est accessible de part et d’autre du sentier. La borne orange fournit le badge après un QCM. Le pont mène à la centrale. Entrer dans la cabine, utiliser E et répondre au QCM pour monter de 6 mètres. Suivre la passerelle à l’étage pour réactiver la turbine. R repositionne au dernier objectif du parcours en cours. La montée se fait uniquement vers l’étage. Pour revenir en forêt après la victoire, rejouer le chapitre.

La version à deux chapitres utilise ?api=blackout&chapter=2 et conserve les trois premières clés. Les clés _mission_blackout_v1_3 à _mission_blackout_v1_5 enregistrent le badge, la montée et la mise en service. Les anciens onglets sans paramètre chapter continuent à lire une progression plafonnée à trois. Aucun acquis n’est réinitialisé lors d’une nouvelle tentative.

## Carte de test admin0

Depuis le bandeau **Carte des niveaux** ou https://wp0.latelier22.fr/mission-energie/#carte, admin0 peut simuler chaque salle, cliquer sur un numéro de question, partir à 4/6 avec la porte ouverte ou chercher la porte secrète à 24/24. Le mode **Défis et épreuve finale** donne accès aux défis publics en lecture et au corrigé, sans enregistrement de score. La création, la publication et le retrait restent dans **Gérer les défis**, qui agit sur le catalogue réel.

Les onze points de départ de Blackout simulent les objets et objectifs nécessaires. **TEST · Retour à la carte** abandonne l’essai. La carte ne rejoue aucune ancienne réponse sur le serveur. Les écritures de simulation utilisent la vérification admin0 et le nonce WordPress, et renvoient le résultat sans mise à jour des acquis. Le parcours normal reste accessible par **Retour à l’accueil**.

Test isolé depuis la racine, après compilation : `CHROMIUM_PATH=/usr/bin/chromium bash energie/tests/mail/run.sh map.cjs`.

## Salons de classe · Blackout

Connecté à WP0, ouvrir **Salons de classe** depuis l’accueil ou https://wp0.latelier22.fr/mission-energie/#salons. Admin0 retrouve aussi ce bouton sur la carte. Choisir la classe, le thème et le niveau, puis ajuster la liste. La recherche permet de cocher des élèves d’autres classes. **Ouvrir le salon** enregistre les inscriptions sélectionnées. Plusieurs salons peuvent coexister. **Inscriptions** modifie le groupe. **Terminer** ferme le salon pour tous. Les élèves doivent actualiser la liste pour voir une nouvelle invitation.

Chaque participant choisit une combinaison parmi six couleurs, enregistrée dans le profil WP0. Les élèves inscrits peuvent rejoindre ces deux chapitres indépendamment de la mission solo. Le parcours de chaque salon commence dans le hall. Chaque thème (Énergie ou Numérique) propose cinq QCM par difficulté (Découverte, Intermédiaire, Avancé), en plus de la lampe à récupérer. Chaque bonne réponse est personnelle. Le professeur peut rejoindre avec sa propre progression.

Le serveur conserve les inscriptions et la progression dans shared/world.sqlite. Les positions des participants sont échangées par requêtes successives espacées de 1,1 s en premier plan. La scène ne représente que les participants du même salon et chapitre. Après 10 s sans mise à jour, la présence disparaît de la liste. Les avatars ne bloquent pas le déplacement. Le jeu solo et la carte de test ne partagent pas leurs positions. Le test local de deux navigateurs utilise la base temporaire du simulateur avec CHROMIUM_PATH=/usr/bin/chromium bash energie/tests/mail/run.sh salons.cjs.

## Atelier IA · séances sur thème libre

Ouvrir https://wp0.latelier22.fr/mission-energie/#salons avec admin0. Indiquer un thème et un public. On peut ajouter plusieurs cours et exercices en PDF texte, DOCX, ODT, PPTX, TXT ou MD (8 Mo par fichier, 60 000 caractères au total). Vérifier le texte extrait, en particulier les formules et les tableaux. Les scans et images nécessitent une transcription. Le texte peut aussi être saisi directement. Sans support, la génération repose sur le thème et le niveau du public.

**Générer** transmet les champs de l’atelier au service IA de WP0. Les cinq QCM suivent une difficulté croissante. L’enseignant vérifie les énoncés, solutions, indices et justifications. La validation ajoute la série à la bibliothèque privée. Sélectionner la classe et ouvrir la séance pour la rendre jouable. On peut créer plusieurs séries sur un même thème. Modifier une série et la valider crée une nouvelle version. Chaque séance existante garde ses questions et ses acquis.

Le jeu conserve uniquement les séries validées et les associations aux séances dans world.sqlite (packs et assignments). Le brouillon et le texte extrait sont temporaires. Les anciennes séances utilisent encore leurs questions d’origine. Le serveur retire les réponses et justifications avant de transmettre les questions aux élèves.
