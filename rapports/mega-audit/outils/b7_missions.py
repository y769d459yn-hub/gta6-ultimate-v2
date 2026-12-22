#!/usr/bin/env python3
"""Méga-audit lot 6 : compare data/missions.json aux pages missions GTABase (b4) : existence, type (obligatoire / facultative / manquable),
chapitre, numéro d'ordre, donneur. Sortie FIABILITE-MISSIONS.csv. Usage : python3 b7_missions.py <racine> <b4.json> <sortie.csv> <resume.json>"""
import sys, os, re, json, csv, collections
R, B4, OUT, RES = sys.argv[1:5]; M = json.load(open(os.path.join(R, 'data', 'missions.json')))['missions']; g = json.load(open(B4))
sl = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower().replace("'", '').replace('!', '')).strip('-')
rows = []; c = collections.Counter(); vus = set()
for m in M:
    k = m['id'] if m['id'] in g else sl(m.get('nomEn') or '') if sl(m.get('nomEn') or '') in g else None; x = g.get(k) or {}; vus.add(k)
    r = {'id': m['id'], 'nom_fr': m['nom'], 'nom_en': m.get('nomEn'), 'chapitre_site': m.get('chapitre'), 'num_site': m.get('num'), 'facultative_site': m.get('facultative'), 'manquable_site': m.get('manquable'),
         'donneur_site': m.get('donneur'), 'gtabase': k or ''}
    if not k: r['statut'] = 'Non vérifiable (absente de la liste missions GTABase)'; c['absente_gtabase'] += 1
    else:
        typ = x.get('type') or ''; fac = 'Optional' in typ; manq = 'Missable' in typ; ch = (re.search(r'\d', x.get('chapitre') or '') or [None])[0]
        e = []
        if fac != bool(m.get('facultative')): e.append(f"type : site {'facultative' if m.get('facultative') else 'principale'} / GTABase {typ}")
        if manq and not m.get('manquable'): e.append('manquable selon GTABase, pas chez nous')
        if ch and str(m.get('chapitre')) != ch: e.append(f"chapitre : site {m.get('chapitre')} / GTABase {ch}")
        if x.get('donneur') and m.get('donneur') and sl(x['donneur']) not in sl(m['donneur']) and sl(m['donneur']) not in sl(x['donneur']): e.append(f"donneur : site {m.get('donneur')} / GTABase {x['donneur']}")
        r.update({'type_gtabase': typ, 'chapitre_gtabase': ch, 'num_gtabase': x.get('numero'), 'donneur_gtabase': x.get('donneur'), 'ecarts': ' ; '.join(e)})
        r['statut'] = 'Contradictoire' if e else 'Confirmée (existence, type, chapitre, donneur)'
        for i in e: c[i.split(' :')[0].split(' selon')[0]] += 1
        if not e: c['confirmee'] += 1
    rows.append(r)
manquantes = [(s, g[s].get('titre'), g[s].get('type'), g[s].get('chapitre')) for s in g if s not in vus]
with open(OUT, 'w', newline='') as fh:
    keys = list(dict.fromkeys(k for r in rows for k in r)); w = csv.DictWriter(fh, fieldnames=keys, delimiter=';'); w.writeheader(); w.writerows(rows)
res = {'missions_site': len(M), 'pages_gtabase': len(g), 'compteurs': c, 'gtabase_absentes_du_site': manquantes,
       'ordre_principal': 'GTABase : 108 obligatoires, 19 facultatives, 8 manquables (135)'}
json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False)[:1500])
