#!/usr/bin/env python3
"""Méga-audit lot 4 : récupère (cache local, 1 requête / 1,5 s, sans contournement) les fiches GTABase citées par data/catalogue.json
et en extrait les données GTA 6 (fabricant, sièges, prix histoire, valeur de vente, poids, motorisation, rapports, inspiration, notes de performance).
Usage : python3 b1_gtabase_vehicules.py <racine> <cache> <sortie.json>"""
import sys, os, json, re, html, time, hashlib, urllib.request
R, CACHE, OUT = sys.argv[1:4]; os.makedirs(CACHE, exist_ok=True)
cat = json.load(open(os.path.join(R, 'data', 'catalogue.json')))['vehicules']
def get(u):
    f = os.path.join(CACHE, hashlib.md5(u.encode()).hexdigest() + '.html')
    if os.path.exists(f): return json.load(open(f + '.meta')), open(f, encoding='utf8', errors='ignore').read()
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit de fiabilite, lecture seule)'}), timeout=30); t = r.read().decode('utf8', 'ignore'); m = {'code': r.status, 'final': r.geturl()}
    except urllib.error.HTTPError as e: t = ''; m = {'code': e.code, 'final': u}
    except Exception as e: t = ''; m = {'code': type(e).__name__, 'final': u}
    open(f, 'w').write(t); json.dump(m, open(f + '.meta', 'w')); time.sleep(1.5); return m, t
def champ(x, k, n=1):
    m = re.search(re.escape(k) + r'\|([^|]+)' + (r'\|([^|]+)' if n > 1 else ''), x); return (m.group(1).strip() if n == 1 else (m.group(1).strip() + ' ' + m.group(2).strip())) if m else None
res = {}
for v in cat:
    u = next((s['url'] for s in v.get('sources', []) if 'gtabase.com' in s.get('url', '')), None)
    if not u: res[v['slug']] = {'url': None}; continue
    m, t = get(u); d = {'url': u, 'http': m['code'], 'final': m['final']}
    if t:
        x = html.unescape(re.sub(r'<[^>]+>', '|', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))); x = re.sub(r'\s*\|[\s|]*', '|', x).replace('\u200b', '')
        d.update({'titre': (re.search(r'<title>([^<]*)', t) or [None, None])[1], 'fabricant': champ(x, 'Fabricant'), 'sieges': champ(x, 'Sièges'), 'prix_histoire': champ(x, 'Prix du mode histoire'),
          'valeur_vente': champ(x, 'Valeur de vente'), 'poids': champ(x, 'Poids', 2), 'motorisation': champ(x, 'Groupe motopropulseur'), 'rapports': champ(x, 'Engrenages'), 'inspiration': champ(x, 'Inspiré de (la vie réelle)'),
          'vitesse': champ(x, 'Vitesse'), 'acceleration': champ(x, 'Accélération'), 'freinage': champ(x, 'Freinage'), 'style': champ(x, 'Style'), 'gta6': '|GTA 6|' in x})
    res[v['slug']] = d
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1); print(len(res), 'fiches ;', sum(1 for d in res.values() if d.get('http') == 200), 'en 200')
