#!/usr/bin/env python3
"""Méga-audit : index des fiches véhicules GTA 6 de GTABase (pages de classe /gta-6/vehicles/?class=X&page=N), 1 requête / 2 s, cache.
Puis rapprochement des 70 véhicules sans adresse valide (b1b) par nom de modèle normalisé. Usage : python3 b14... <racine> <cache> <b1b.json> <sortie.json>"""
import sys, os, re, json, time, urllib.request, unicodedata
R, C, B1B, OUT = sys.argv[1:5]; os.makedirs(C, exist_ok=True)
def get(u):
    f = os.path.join(C, re.sub(r'[^\w]', '_', u)[-120:] + '.html')
    if os.path.exists(f): return open(f, encoding='utf8').read()
    try: t = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit)'}), timeout=30).read().decode('utf8', 'ignore')
    except Exception: t = ''
    time.sleep(2); open(f, 'w', encoding='utf8').write(t); return t
base = 'https://www.gtabase.com/gta-6/vehicles/'
t0 = get(base); classes = sorted(set(re.findall(r'\?class=([a-z-]+)', t0)))
liens = {}
EXCL = re.compile(r'^(best-|top-|all-|fastest|cheapest|rarest|how-|where-)')
for k in classes:
    for p in range(1, 15):
        t = get(f'{base}?class={k}&page={p}')
        n = {m.group(1): m.group(2) for m in re.finditer(r'href="(?:https://www\.gtabase\.com)?/gta-6/vehicles/([a-z0-9-]+)"[^>]*>\s*(?:<[^>]+>\s*)*([^<]{2,60})', t)}
        new = {s: v for s, v in n.items() if s not in liens and not EXCL.match(s)}
        liens.update(new)
        if not new: break
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower())
cat = {v['slug']: v for v in json.load(open(os.path.join(R, 'data/catalogue.json')))['vehicules']}
b1b = json.load(open(B1B))
idx = {}
for s, n in liens.items(): idx.setdefault(norm(s), s); idx.setdefault(norm(n), s)
res = {}
for s, x in b1b.items():
    if x.get('nouvelle_url'): res[s] = {**x, 'methode': 'b1b'}; continue
    v = cat.get(s, {}); cands = []
    for n in [v.get('modele'), v.get('nom'), s, s.split('-', 1)[-1]]:
        if n and norm(n) in idx: cands.append(idx[norm(n)])
    cands = list(dict.fromkeys(cands))
    res[s] = {**x, 'candidats_index': ['https://www.gtabase.com/gta-6/vehicles/' + c for c in cands], 'methode': 'index par classe'}
json.dump({'classes': classes, 'fiches_index': len(liens), 'resultats': res}, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(len(classes), 'classes ;', len(liens), 'fiches ;', sum(1 for r in res.values() if r.get('nouvelle_url') or r.get('candidats_index')), '/', len(res), 'adresses retrouvées ou candidates')
