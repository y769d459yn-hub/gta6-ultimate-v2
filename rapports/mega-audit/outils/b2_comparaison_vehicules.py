#!/usr/bin/env python3
"""Méga-audit lot 4 : compare chaque fiche véhicule (catalogue + correctifs, valeurs AFFICHÉES) aux données GTA 6 de GTABase (b1).
Sortie : FIABILITE-VEHICULES.csv (un véhicule par ligne, statut par champ). Usage : python3 b2_comparaison_vehicules.py <racine> <b1.json> <sortie.csv> <resume.json>"""
import sys, os, json, re, csv, collections
R, B1, OUT, RES = sys.argv[1:5]
cat = json.load(open(os.path.join(R, 'data', 'catalogue.json')))['vehicules']; corr = json.load(open(os.path.join(R, 'data', 'catalogue-correctifs.json')))['vehicules']
ver = json.load(open(os.path.join(R, 'data', 'verification.json')))['vehicules']; g = json.load(open(B1))
num = lambda s: int(re.sub(r'\D', '', s)) if s and re.search(r'\d', s) else None
TR = {'propulsion': 'rwd', 'traction': 'fwd', 'quatre roues motrices': 'awd', 'intégrale': 'awd'}
GT = lambda s: None if not s else 'awd' if re.search(r'4x4|awd|intégrale|quatre', s, re.I) else 'rwd' if re.search(r'rwd|propulsion|arrière', s, re.I) else 'fwd' if re.search(r'fwd|traction|avant', s, re.I) else s.lower()
rows = []; c = collections.Counter()
for v in cat:
    s = v['slug']; x = g.get(s, {}); aff = {**v, **corr.get(s, {})}
    r = {'slug': s, 'nom': v['nom'], 'fabricant': v.get('fabricant'), 'statut_presence_interne': (ver.get(s) or {}).get('statut'), 'gtabase_url': x.get('url'), 'gtabase_http': x.get('http'),
         'gtabase_titre': (x.get('titre') or '')[:80]}
    ok = x.get('http') == 200 and x.get('fabricant')
    def cmp(ch, nous, eux, f=lambda a: a):
        if not nous: r[ch] = 'absent chez nous' + (f' (GTABase : {eux})' if eux else ''); c[ch + ':absent'] += 1; return
        if not ok or not eux: r[ch] = f'non vérifiable ({nous})'; c[ch + ':non_verifiable'] += 1; return
        if f(nous) == f(eux): r[ch] = f'confirmé ({nous})'; c[ch + ':confirme'] += 1
        elif ch in ('poids', 'rapports'): r[ch] = f'Incorrecte (valeur reprise de GTA V/Online selon catalogue-correctifs) : nous {nous} / GTABase GTA 6 {eux}'; c[ch + ':incorrect'] += 1
        else: r[ch] = f'Contradictoire : nous {nous} / GTABase {eux}'; c[ch + ':contradictoire'] += 1
    cmp('fabricant', v.get('fabricant'), x.get('fabricant'), lambda a: a.lower().replace('-', ' '))
    cmp('places', v.get('places'), x.get('sieges'), num)
    cmp('poids', aff.get('poids'), re.sub(r'(?i)\s*kg', '', x.get('poids')) if x.get('poids') else None, num)
    cmp('rapports', aff.get('rapports'), x.get('rapports'), num)
    cmp('transmission', aff.get('transmission'), x.get('motorisation'), GT)
    cmp('inspiration', v.get('inspiration'), x.get('inspiration'), lambda a: re.sub(r'\W', '', a.lower()))
    r['prix_histoire_gtabase'] = x.get('prix_histoire'); r['valeur_vente_gtabase'] = x.get('valeur_vente')
    r['poids_rapports_affiches_dans_le_resume'] = 'oui' if s not in corr and re.search(r'\d rapports|\d kg', v.get('resume') or '') else 'non'
    rows.append(r)
with open(OUT, 'w', newline='') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0]), delimiter=';'); w.writeheader(); w.writerows(rows)
inc_resume = [r['slug'] for r in rows if r['poids_rapports_affiches_dans_le_resume'] == 'oui' and ('Incorrecte' in r['poids'] or 'Incorrecte' in r['rapports'])]
res = {'vehicules': len(rows), 'gtabase_lus': sum(1 for r in rows if r['gtabase_http'] == 200), 'compteurs': dict(sorted(c.items())), 'resume_affiche_valeurs_incorrectes': len(inc_resume), 'exemples': inc_resume[:15]}
json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False, indent=0)[:2500])
