#!/usr/bin/env python3
"""Méga-audit : nouvelles adresses GTABase des véhicules sans lien valide (b1b : 404 ou absent), d'après le plan du site public de GTABase
(sitemap.en-GB.4seo.*.xml, fiches /gta-6/vehicles/<slug>). Candidat = même nom de modèle normalisé ; chaque candidat est ouvert (1 requête / 2 s)
et accepté seulement si le titre H1 de la page correspond au modèle (« confirmée »), sinon « à examiner ».
Usage : python3 b15... <racine> <liste_urls.txt> <b1b.json> <cache> <sortie.json>"""
import sys, os, re, json, time, html, urllib.request, unicodedata
R, L, B1B, C, OUT = sys.argv[1:6]; os.makedirs(C, exist_ok=True)
urls = [u.strip() for u in open(L) if u.strip()]
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', html.unescape(s or '')).encode('ascii', 'ignore').decode().lower().replace('’', ''))
idx = {}
for u in urls: idx.setdefault(norm(u.rstrip('/').rsplit('/', 1)[-1]), u)
cat = {v['slug']: v for v in json.load(open(os.path.join(R, 'data/catalogue.json')))['vehicules']}
def get(u):
    f = os.path.join(C, re.sub(r'[^\w]', '_', u)[-110:] + '.html')
    if os.path.exists(f): return open(f, encoding='utf8').read()
    try: t = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit)'}), timeout=30).read().decode('utf8', 'ignore')
    except Exception: t = ''
    time.sleep(2); open(f, 'w', encoding='utf8').write(t); return t
res = {}
for s, x in json.load(open(B1B)).items():
    v = cat.get(s, {}); noms = [v.get('modele'), (v.get('nom') or '').replace(v.get('fabricant') or '#', '').strip(), s.split('-', 1)[-1], s]
    cand = next((idx[norm(n)] for n in noms if n and norm(n) in idx), None)
    r = {'ancienne_url': x.get('ancienne_url'), 'http_ancienne': x.get('http'), 'nouvelle_url': cand, 'confiance': 'aucune fiche correspondante dans le plan du site GTABase'}
    if cand:
        t = get(cand); h1 = html.unescape(re.sub(r'<[^>]+>', '', (re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S) or [None, ''])[1])).strip()
        ok = any(n and norm(n) and norm(n) in norm(h1) for n in noms[:2])
        r.update({'titre_page': h1[:120], 'confiance': 'confirmée (titre de la page = modèle)' if ok else 'à examiner (titre différent)'})
    res[s] = r
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
import collections; print(collections.Counter(r['confiance'] for r in res.values()))
