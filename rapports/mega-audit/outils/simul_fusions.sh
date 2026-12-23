#!/usr/bin/env bash
# Simulation locale des 6 fusions dans l'ordre prévu ; refs locales simul/etape-N, rien n'est poussé.
S=/tmp/claude-0/s/417989300976/scratchpad; R=/home/user/gta6-ultimate-v2; T=$S/ma/rapports/mega-audit/outils/controle_fusion.sh
cd $R && git fetch -q origin
BASE=origin/main; n=0
for b in retrait-sources-publiques glitch-retrait-precaution corrections-vehicules corrections-missions corrections-collections app-refonte-mobile; do
  n=$((n+1)); W=$S/simul/etape-$n; rm -rf $W; mkdir -p $W
  echo "=== Étape $n : $b (base $BASE)"
  bash $T $BASE origin/claude/$b $W > $W/sortie.txt 2>&1; echo "code $?" >> $W/sortie.txt; cat $W/sortie.txt
  # ref cumulée pour l'étape suivante
  git worktree add -q --detach $S/simul/tmp $BASE && (cd $S/simul/tmp && (git merge -q --no-edit origin/claude/$b >/dev/null 2>&1 || { python3 $S/outils/union_autor.py && git add rapports/seo-suivi/registre/autorisations.json && git commit -q --no-edit; }) && git branch -f simul/etape-$n HEAD) ; git worktree remove --force $S/simul/tmp
  BASE=simul/etape-$n
done
echo FIN
