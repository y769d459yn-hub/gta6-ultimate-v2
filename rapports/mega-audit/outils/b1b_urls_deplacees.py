#!/usr/bin/env python3
"""Méga-audit lot 11 : pour chaque lien GTABase véhicule en 404 (ou absent), essaie les adresses actuelles de GTABase construites depuis le modèle
(/fr/vehicules/gta-6/<m>, /vehicles/gta-6/<m>) ; 1 requête / 2 s ; aucune autre méthode. Usage : python3 b1b_urls_deplacees.py <racine> <b1.json> <sortie.json>"""
import sys, os, re, json, time, urllib.request, unicodedata
R, B1, OUT = sys.argv[1:4]; g = json.load(open(B1)); cat = {v['slug']: v for v in json.load(open(os.path.join(R, 'data', 'catalogue.json')))['vehicules']}
sl = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower().replace("'", '')).strip('-')
def st(u):
    try: r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit de fiabilite, lecture seule)'}), timeout=25); return r.status, r.geturl()
    except urllib.error.HTTPError as e: return e.code, u
    except Exception as e: return type(e).__name__, u
res = {}
for s, x in g.items():
    if x.get('http') == 200: continue
    v = cat[s]; cands = []
    if x.get('url'): cands.append(x['url'].rstrip('/').split('/')[-1])
    cands += [sl(v.get('modele') or ''), sl(v['nom'].split(' ', 1)[-1]), s]
    trouve = None
    for c in dict.fromkeys(k for k in cands if k):
        for u in (f'https://www.gtabase.com/fr/vehicules/gta-6/{c}', f'https://www.gtabase.com/vehicles/gta-6/{c}'):
            code, fin = st(u); time.sleep(2)
            if code == 200: trouve = fin; break
        if trouve: break
    res[s] = {'ancienne_url': x.get('url'), 'http': x.get('http'), 'nouvelle_url': trouve, 'confiance': 'élevée (même modèle, page GTA 6 de GTABase)' if trouve else 'aucune adresse trouvée'}
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1); print(len(res), 'liens examinés ;', sum(1 for r in res.values() if r['nouvelle_url']), 'nouvelles adresses')
