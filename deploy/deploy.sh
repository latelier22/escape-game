#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
remote='debian@vps.latelier22.fr'
release="$(date -u +%Y%m%d%H%M%S)-$$"
staging="/home/debian/snt-deploy-$release"
for executable in pnpm ssh rsync; do
  command -v "$executable" >/dev/null || { echo "Commande manquante : $executable" >&2; exit 1; }
done
printf '\n[1/4] Compilation du jeu\n'
pnpm run build
printf '\n[2/4] Préparation du transfert\n'
ssh "$remote" "mkdir -m 700 '$staging'"
printf '\n[3/4] Transfert du jeu (sans les sauvegardes locales)\n'
rsync -az --exclude='data/' dist server deploy/provision.sh "$remote:$staging/"
printf '\n[4/4] Installation sur le VPS — sudo peut demander le mot de passe\n'
ssh -t "$remote" "sudo bash '$staging/provision.sh' '$release'"
printf '\nJeu déployé : https://snt.sacrecoeur22.fr/\n'
