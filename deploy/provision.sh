#!/usr/bin/env bash
set -euo pipefail
# SNT_ADVENTURE_MANAGED: déploiement dédié à snt.sacrecoeur22.fr.
[[ $EUID -eq 0 ]] || { echo 'Ce script doit être lancé avec sudo.' >&2; exit 1; }
release=${1:?Identifiant de version manquant}
[[ $release =~ ^[0-9]{14}-[0-9]+$ ]] || exit 1
staging="/home/debian/snt-deploy-$release"
root=/var/www/snt-adventure-3d
site=/etc/nginx/sites-available/snt.sacrecoeur22.fr
link=/etc/nginx/sites-enabled/snt.sacrecoeur22.fr
marker='# SNT_ADVENTURE_MANAGED'
[[ -f "$staging/dist/index.html" && -f "$staging/server/api.php" ]] || { echo 'Transfert incomplet.' >&2; exit 1; }
command -v nginx >/dev/null || { echo 'Nginx est requis.' >&2; exit 1; }
[[ -S /run/php/php8.2-fpm.sock ]] || { echo 'PHP 8.2 FPM doit être actif.' >&2; exit 1; }
php -r 'exit(extension_loaded("pdo_sqlite") ? 0 : 1);' || { echo 'PDO SQLite est requis.' >&2; exit 1; }
# Ne pas écraser un virtual host créé indépendamment de ce script.
if [[ -e "$site" ]] && ! grep -qF "$marker" "$site"; then
  echo "Le fichier $site existe déjà et n’est pas géré par ce projet." >&2; exit 1
fi
if [[ -e "$link" || -L "$link" ]]; then
  [[ $(readlink -f "$link") == "$site" ]] || { echo 'Lien Nginx existant incompatible.' >&2; exit 1; }
fi
if [[ ! -e "$site" ]] && nginx -T 2>/dev/null | grep -E '^[[:space:]]*server_name[[:space:]]' | grep -Eq '(^|[[:space:]])snt\.sacrecoeur22\.fr([[:space:];]|$)'; then
  echo 'Ce domaine est déjà configuré dans un autre fichier Nginx.' >&2; exit 1
fi
nginx -t
if ! command -v certbot >/dev/null || ! certbot plugins 2>/dev/null | grep -q nginx; then
  apt-get update
  DEBIAN_FRONTEND=noninteractive apt-get install -y certbot python3-certbot-nginx
fi
install -d -m 755 "$root" "$root/releases" "$root/shared"
install -d -o www-data -g www-data -m 700 "$root/shared/data"
# Ne pas exposer les données PHP, même si la disposition du frontend évolue.
install -d -m 755 "$root/releases/$release"
cp -R "$staging/dist" "$staging/server" "$root/releases/$release/"
chown -R root:root "$root/releases/$release"
find "$root/releases/$release" -type d -exec chmod 755 {} +
find "$root/releases/$release" -type f -exec chmod 644 {} +
ln -s "$root/shared/data" "$root/releases/$release/server/data"
previous=$(readlink "$root/current" || true)
created_site=false
created_link=false
rollback() {
  echo 'Échec : restauration de la version précédente.' >&2
  if [[ -n "$previous" ]]; then
    ln -sfn "$previous" "$root/current.rollback"
    mv -Tf "$root/current.rollback" "$root/current"
  else
    rm -f "$root/current"
  fi
  if [[ $created_link == true ]]; then rm -f "$link"; fi
  if [[ $created_site == true ]]; then rm -f "$site"; fi
  if nginx -t; then systemctl reload nginx; fi
}
trap rollback ERR
ln -s "$root/releases/$release" "$root/current.next"
mv -Tf "$root/current.next" "$root/current"
if [[ ! -e "$site" ]]; then
  created_site=true
  cat > "$site" <<'NGINX'
# SNT_ADVENTURE_MANAGED
server {
    listen 80;
    listen [::]:80;
    server_name snt.sacrecoeur22.fr;
    root /var/www/snt-adventure-3d/current/dist;
    add_header X-Content-Type-Options nosniff always;
    location = / { return 302 /adventure-3d/; }
    location = /adventure-3d { return 301 /adventure-3d/; }
    location = /adventure-3d/api {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME /var/www/snt-adventure-3d/current/server/api.php;
        fastcgi_param HTTPS $https if_not_empty;
        fastcgi_pass unix:/run/php/php8.2-fpm.sock;
        client_max_body_size 2k;
    }
    location /adventure-3d/ {
        alias /var/www/snt-adventure-3d/current/dist/;
        index index.html;
    }
    location / { return 404; }
}
NGINX
fi
if [[ ! -e "$link" ]]; then
  created_link=true
  ln -s "$site" "$link"
fi
nginx -t
systemctl reload nginx
# Certbot installe HTTPS et active son renouvellement automatique.
if [[ ! -f /etc/letsencrypt/live/snt.sacrecoeur22.fr/fullchain.pem ]] || ! grep -q 'ssl_certificate' "$site"; then
  certbot --nginx --non-interactive --agree-tos --register-unsafely-without-email --redirect -d snt.sacrecoeur22.fr
fi
nginx -t
systemctl reload nginx
curl --fail --silent --show-error --resolve snt.sacrecoeur22.fr:443:127.0.0.1 https://snt.sacrecoeur22.fr/adventure-3d/ -o /dev/null
curl --fail --silent --show-error --resolve snt.sacrecoeur22.fr:443:127.0.0.1 https://snt.sacrecoeur22.fr/adventure-3d/api | php -r '$r=json_decode(stream_get_contents(STDIN),true); if(!is_array($r)||!isset($r["csrf"],$r["solved"]))exit(1); echo "Frontend HTTPS et API SQLite : OK\n";'
trap - ERR
rm -rf "$staging"
printf 'Version active : %s\n' "$release"
