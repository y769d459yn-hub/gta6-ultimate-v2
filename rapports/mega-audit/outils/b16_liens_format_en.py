#!/usr/bin/env python3
"""Méga-audit : essai du format d'adresse actuel de GTABase /gta-6/vehicles/<modèle> (anglais) pour les véhicules sans lien valide (b1b).
1 requête / 2 s ; accepté seulement si la page répond 200 et que son H1 contient le nom du modèle. Usage : python3 b16... <racine> <b1b.json> <cache> <sortie.json>"""
import sys, os, re, json, time, html, urllib.request, unicodedata
R, B1B, C, OUT = sys.argv[1:5]; os.makedirs(C, exist_ok=True)
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', html.unescape(s or '')).encode('ascii', 'ignore').decode().lower())
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower().replace("'", '').replace('’', '')).strip('-')
cat = {v['slug']: v for v in json.load(open(os.path.join(R, 'data/catalogue.json')))['vehicules']}
V = json.load(open(os.path.join(R, 'data/verification.json'))); V = V.get('vehicules', V)
def get(u):
    f = os.path.join(C, re.sub(r'[^\w]', '_', u)[-110:] + '.html')
    if os.path.exists(f): t = open(f, encoding='utf8').read(); return (200 if t else 404), t
    try: r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit)'}), timeout=30); t = r.read().decode('utf8', 'ignore'); code = 200
    except urllib.error.HTTPError as e: t, code = '', e.code
    except Exception: t, code = '', 'erreur'
    time.sleep(2); open(f, 'w', encoding='utf8').write(t); return code, t
res = {}
for s, x in json.load(open(B1B)).items():
    v = cat.get(s, {}); w = (V.get(s) or {}).get('wiki'); noms = [n for n in [w, v.get('modele'), (v.get('nom') or '').replace(v.get('fabricant') or '#', '').strip()] if n]
    r = {'ancienne_url': x.get('ancienne_url'), 'statut_presence': (V.get(s) or {}).get('statut'), 'nouvelle_url': None, 'confiance': 'aucune adresse trouvée'}
    for n in dict.fromkeys(slug(n) for n in noms):
        u = f'https://www.gtabase.com/gta-6/vehicles/{n}'; code, t = get(u)
        if code != 200: continue
        h1 = html.unescape(re.sub(r'<[^>]+>', '', (re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S) or [None, ''])[1])).strip()
        ok = any(norm(m) in norm(h1) for m in noms)
        r.update({'nouvelle_url': u, 'titre_page': h1[:100], 'confiance': 'confirmée (page 200, titre = modèle)' if ok else 'à examiner (titre différent)'}); break
    res[s] = r
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
import collections; print(collections.Counter(r['confiance'] for r in res.values()))
