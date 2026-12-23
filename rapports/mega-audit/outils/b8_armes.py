#!/usr/bin/env python3
"""Méga-audit lot 5 : compare les 99 modèles et 132 variantes (data/armes.json) aux 203 pages armes GTA 6 de GTABase (b3) :
rapprochement par nom, fabricant, classe, prix boutique, capacité. Sortie FIABILITE-ARMES.csv. Usage : python3 b8_armes.py <racine> <b3.json> <sortie.csv> <resume.json>"""
import sys, os, re, json, csv, collections
R, B3, OUT, RES = sys.argv[1:5]; A = json.load(open(os.path.join(R, 'data', 'armes.json')))['armes']; g = json.load(open(B3))
n = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower().replace('&', 'and'))
idx = {}
for s, x in g.items():
    if x.get('nom'):
        t = x['nom'].split('(')[0].strip(); idx[n(t)] = s; idx[n(s)] = s
        if x.get('fabricant'): idx[n(t.replace(x['fabricant'], '', 1))] = s
num = lambda s: int(re.sub(r'\D', '', s)) if s and re.search(r'\d', s) else None
rows = []; c = collections.Counter()
def ligne(id_, nom, nom_en, fiche, parent=None, typ='modèle'):
    k = idx.get(n(id_)) or idx.get(n(nom_en)) or idx.get(n(nom))
    x = g.get(k, {})
    r = {'id': id_, 'type': typ, 'parent': parent or '', 'nom': nom, 'gtabase': k or '', 'gtabase_nom': x.get('nom', '')}
    e = []
    if not k:
        ind = [y['nom'].split(':')[0] for y in g.values() if y.get('nom') and len(n(id_)) >= 3 and re.search(r'(?<![a-z0-9])' + re.escape(n(id_)) + r'(?![a-z0-9])', ' '.join(re.sub(r'[^a-z0-9 ]', '', y['nom'].lower().replace('-', '')).split()))]
        if ind: r['statut'] = 'Confirmée indirectement (variantes GTABase : ' + ', '.join(ind[:3]) + ')'; c[typ + ':indirecte'] += 1
        else: r['statut'] = 'Non vérifiable (aucune page GTABase rapprochée)'; c[typ + ':non_rapprochee'] += 1
        rows.append(r); return
    f = fiche or {}
    if f.get('fabricant') and x.get('fabricant') and n(f['fabricant']) != n(x['fabricant']): e.append(f"fabricant {f['fabricant']} / {x['fabricant']}")
    pf, pg = num(str(f.get('prix_releve') or f.get('prix') or '')), num(x.get('prix'))
    if pf and pg and pf != pg: e.append(f'prix {pf} / {pg}')
    cf, cg = num(str(f.get('chargeur') or f.get('capacite') or '')), num(x.get('capacite'))
    if cf and cg and cf != cg: e.append(f'capacité {cf} / {cg}')
    r.update({'fabricant_site': f.get('fabricant'), 'fabricant_gtabase': x.get('fabricant'), 'prix_site': pf, 'prix_gtabase': pg, 'capacite_site': cf, 'capacite_gtabase': cg,
              'deblocage_gtabase': (x.get('deblocage') or '')[:120], 'ecarts': ' ; '.join(e)})
    r['statut'] = ('Contradictoire' if e else 'Confirmée (existence' + (', champs comparés' if (pf or cf or f.get('fabricant')) else '') + ')'); c[typ + (':ecart' if e else ':confirmee')] += 1; rows.append(r)
for a in A:
    ligne(a['id'], a['nom'], a.get('nom_en'), a.get('fiche'))
    for v in a.get('variantes', []): ligne(v['id'], v['nom'], v.get('nom_en'), v, a['id'], 'variante')
with open(OUT, 'w', newline='') as fh:
    keys = list(dict.fromkeys(k for r in rows for k in r)); w = csv.DictWriter(fh, fieldnames=keys, delimiter=';'); w.writeheader(); w.writerows(rows)
vus = {r['gtabase'] for r in rows}; man = [(s, g[s].get('nom'), g[s].get('classe')) for s in g if s not in vus and g[s].get('nom')]
res = {'compteurs': c, 'gtabase_non_rapprochees': len(man), 'liste': man}
json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False)[:2500])
