#!/usr/bin/env bash
# Contrôle avant/après une fusion, sans rien fusionner ni publier.
# Usage : controle_fusion.sh <base> <branche> <dossier_travail> [--appli <url_ancienne_appli>]
#   <base> : référence de départ (ex. origin/main, ou le résultat local des fusions précédentes)
#   <branche> : branche à fusionner (ex. origin/claude/retrait-sources-publiques)
# Produit dans <dossier_travail> : comparaison.json, registre.txt, verifier.txt, resume.txt. Code de sortie ≠ 0 si un contrôle bloque.
set -uo pipefail
BASE=$1; BR=$2; W=$3; APPLI=${5:-}
OUT=$(cd "$(dirname "$0")" && pwd); REPO=$(git rev-parse --show-toplevel); mkdir -p "$W"; rc=0
git -C "$REPO" fetch -q origin
construire() { # $1 = dossier du worktree
  (cd "$1" && timeout 1200 node scripts/build.mjs >/dev/null 2>&1) || { echo "ÉCHEC du build dans $1"; return 1; }
}
rm -rf "$W/avant" "$W/apres"; git -C "$REPO" worktree prune
git -C "$REPO" worktree add -q --detach "$W/avant" "$BASE" && construire "$W/avant" || exit 2
git -C "$REPO" worktree add -q --detach "$W/apres" "$BASE"
if ! git -C "$W/apres" merge -q --no-edit "$BR" >/dev/null 2>&1; then
  U=$(git -C "$W/apres" diff --name-only --diff-filter=U)
  if [ "$U" = "rapports/seo-suivi/registre/autorisations.json" ] && [ -x "$OUT/union_autor.py" -o -f "$OUT/union_autor.py" ]; then
    (cd "$W/apres" && python3 "$OUT/union_autor.py") && git -C "$W/apres" add "$U" && git -C "$W/apres" commit -q --no-edit
    echo "Conflit résolu sur le registre des autorisations (union des entrées)" > "$W/conflits.txt"
  else echo "CONFLIT : $U" | tee "$W/conflits.txt"; exit 3; fi
fi
construire "$W/apres" || exit 2
python3 "$OUT/comparer_builds.py" "$W/avant/docs" "$W/apres/docs" "$W/comparaison.json" > "$W/resume.txt" || rc=1
(cd "$W/apres" && node scripts/verifier.mjs > "$W/verifier.txt" 2>&1) || rc=1
grep -q " 0 erreur" "$W/verifier.txt" || rc=1
(cd "$W/apres" && python3 tools/seo_registre.py > "$W/registre.txt" 2>&1; git checkout -q -- rapports/seo-suivi 2>/dev/null)
# Sauvegardes et appli : seulement si la branche touche l'appli ou les données de progression
if git -C "$W/apres" diff --name-only "$BASE"...HEAD | grep -qE '^(app/|scripts/app-|data/(missions|collections|carte)\.json)'; then
  (cd "$W/apres" && timeout 1800 node scripts/app-bundle.mjs --images-1280 > "$W/appli.txt" 2>&1 && node scripts/app-verifier.mjs >> "$W/appli.txt" 2>&1) || rc=1
  echo "Appli reconstruite : lancer les bancs (sauvegarde des missions, migration des collections, cohérence site/appli, scénarios) avec l'ancienne appli $APPLI et la nouvelle (app/www servie localement)." >> "$W/resume.txt"
fi
{ echo; echo "Retour arrière prévu (après accord) : git revert -m 1 <commit de fusion> sur main, puis republication par l'action « Publier le site » ; la sauvegarde « Sauvegarde avant mise en ligne » est créée automatiquement à chaque publication."; } >> "$W/resume.txt"
cat "$W/resume.txt"; tail -1 "$W/verifier.txt"
git -C "$REPO" worktree remove --force "$W/avant"; git -C "$REPO" worktree remove --force "$W/apres"
exit $rc
