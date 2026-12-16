# SNT Adventure 3D

Premier prototype de moteur pédagogique : salle SNT « Le réseau perdu », personnage procédural animé, caméra à la troisième personne Ecctrl, physique Rapier, trois énigmes, inventaire, porte déverrouillable et progression PHP/SQLite. Les décors sont construits avec des primitives pour éviter des téléchargements de modèles externes.

## Démarrer en local

Prérequis : Node 20.19+ et PHP 8.1+ avec PDO SQLite.

```sh
pnpm install
pnpm run dev:api
# Dans un deuxième terminal :
pnpm dev
```

Ouvrir http://127.0.0.1:5173/adventure-3d/. Le proxy Vite transmet les requêtes API au serveur PHP sur le port 8081. Le service PHP doit être lancé pour répondre et sauvegarder. Une indisponibilité est affichée explicitement ; aucune réponse n’est validée localement.

ZQSD, WASD ou flèches pour avancer ; maintenir le clic et déplacer la souris pour orienter la caméra ; espace pour sauter ; Maj pour courir ; E pour interagir ; I pour l’inventaire ; Échap pour fermer une fenêtre. Prototype destiné au clavier et à la souris.

## Ajouter des énigmes

Les objets et questions sont dans `public/mission.json`. Chaque objet définit un identifiant unique, une position `[x,y,z]`, un type visuel (`cabinet`, `computer`, `safe`), un titre, une question, un indice, des points et un objet récompense. La porte s’ouvre après résolution de tous les objets de la mission.

Les réponses acceptées sont exclusivement dans `server/answers.php`, hors de `public` et du bundle Vite. Ajouter le même identifiant dans ce fichier. Les réponses sont comparées après suppression des espaces de début/fin et passage en minuscules. Le parcours de `public/levels.json` suit quatre étapes avec des identifiants uniques. Le laboratoire réseau (3 énigmes) ouvre l’atelier Web (5), puis la base sous-marine (3) et l’observatoire orbital (3). Chaque sortie nécessite toutes les réponses du niveau. Le serveur vérifie les prérequis. La touche I permet de revisiter les salles accessibles. La reprise dépend de la session PHP. Tester la progression avec `python3 tests/progression.py` sur une base temporaire.

La progression est enregistrée dans `server/data/progress.sqlite` avec une session anonyme et un cookie HttpOnly/SameSite. Elle se retrouve lors d’un rechargement dans le même navigateur tant que la session PHP subsiste. Ce mécanisme ne remplace pas une connexion élève WP0 ; la reprise entre appareils et les résultats enseignants nécessitent cette intégration. Le score est présenté à partir des objets résolus, il n’est pas un bulletin de résultats sécurisé.

## Déploiement automatique

Depuis le Mac, dans le dossier du projet :

```sh
pnpm run deploy:vps
```

La commande compile avec pnpm, transfère par SSH/rsync vers `debian@vps.latelier22.fr`, installe les fichiers dans `/var/www/snt-adventure-3d/releases`, configure le domaine `snt.sacrecoeur22.fr` avec Nginx et PHP 8.2 FPM, puis active HTTPS avec Certbot. Le domaine doit pointer vers le VPS et les ports 80/443 doivent être accessibles. SSH et sudo peuvent demander leur mot de passe ; aucun mot de passe n’est enregistré dans le projet.

Certbot crée un compte sans adresse email et accepte les conditions Let’s Encrypt pour obtenir le certificat. Le renouvellement est géré par le paquet Certbot. La racine du domaine redirige vers `/adventure-3d/`, ce qui conserve les chemins utilisés en local.

Les déploiements suivants utilisent la même commande et préservent les données SQLite dans `shared/data`. Les anciennes versions restent disponibles dans `releases`. Un échec de configuration ou des vérifications finales restaure le lien vers la version précédente. Un virtual host existant qui n’est pas géré par ce projet n’est pas écrasé. L’ajout des paquets Certbot reste en place même si un déploiement échoue.

Les scripts ont été vérifiés syntaxiquement ; l’exécution distante doit être faite depuis le Mac, l’environnement de l’agent n’ayant pas accès au VPS.

## Validation

`pnpm build` vérifie TypeScript et génère les fichiers statiques. `pnpm test` lance les tests navigateur (Chromium Playwright nécessaire : `pnpm exec playwright install chromium`) et démarre les serveurs locaux. Les tests API vérifient le refus des mauvaises réponses et des requêtes sans jeton, ainsi que la persistance d’une résolution. Ces tests nécessitent un environnement autorisant l’ouverture de ports locaux.

## Suite prévue

Hall et atelier STI2D, import de décors GLB, modèles animés remplaçables, connexion WP0, progression liée aux comptes, tableau enseignant, puis éditeur pédagogique. Ces fonctionnalités restent à développer.

Références techniques : https://github.com/pmndrs/ecctrl et https://r3f.docs.pmnd.rs/getting-started/installation. Ecctrl est utilisé sous licence MIT ; les licences des dépendances restent applicables.

## Vérifications avant publication

Avant publication, exécuter pnpm build et pnpm test, puis parcourir les quatre salles sous Chromium avec WebGL actif. Vérifier la caméra, les collisions, les sorties et la restauration des récompenses après rechargement.
