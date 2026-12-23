#!/usr/bin/env python3
"""Méga-audit : seconde source (GTA Wiki, gta.wiki) pour les contradictions véhicules nous / GTABase.
Lit FIABILITE-VEHICULES.csv, télécharge la page GTA Wiki du modèle (1 requête / 1,5 s, cache), extrait capacité, constructeur,
« based on », transmission (tableau de maniabilité, par jeu). Usage : python3 b13_wiki_contradictions.py <racine> <cache> <sortie.json>"""
import sys, os, re, csv, json, html, time, urllib.request, urllib.parse
R, CACHE, OUT = sys.argv[1:4]; os.makedirs(CACHE, exist_ok=True)
cat = {v['slug']: v for v in json.load(open(os.path.join(R, 'data/catalogue.json')))['vehicules']}
rows = list(csv.DictReader(open(os.path.join(R, 'rapports/mega-audit/FIABILITE-VEHICULES.csv')), delimiter=';'))
cible = {r['slug']: {k: r[k] for k in r if 'Contradictoire' in (r[k] or '')} for r in rows}
cible = {s: c for s, c in cible.items() if c}
def get(titre):
    f = os.path.join(CACHE, re.sub(r'[^\w-]', '_', titre) + '.html')
    if os.path.exists(f): return open(f, encoding='utf8').read()
    u = 'https://gta.wiki/w/' + urllib.parse.quote(titre.replace(' ', '_'))
    try: t = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit)'}), timeout=30).read().decode('utf8', 'ignore')
    except Exception as e: t = ''
    time.sleep(1.5); open(f, 'w', encoding='utf8').write(t); return t
def txt(t): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))))
res = {}
for s, c in cible.items():
    v = cat.get(s, {}); noms = [v.get('modele'), v.get('nom'), (v.get('nom') or '').split(' ', 1)[-1]]
    t = ''; titre = None
    for n in [x for x in noms if x]:
        n = re.sub(r"[’']", "'", n); t = get(n)
        if 'Grand Theft Auto VI' in t: titre = n; break
    x = txt(t) if titre else ''
    g = lambda rx: (re.search(rx, x) or [None, None])[1]
    dr = re.search(r'Drivetrain Mass \(kg / lbs\)(.{0,400})', x)
    res[s] = {'contradictions': c, 'wiki_page': titre, 'wiki_vi': bool(titre),
              'capacite': g(r'Capacity (\d+)'), 'constructeur': g(r'Manufacturer ([A-Z][\w\-& ]{1,25}?) (?:Prices|Price|Spawn|Model|Vehicle)'),
              'based_on': g(r'Based on (.{3,80}?) (?:Manufacturer|Capacity|Prices|Model|Spawn)'), 'maniabilite_par_jeu': dr.group(1)[:300] if dr else None}
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1); print(len(res), 'véhicules ;', sum(1 for r in res.values() if r['wiki_vi']), 'pages GTA Wiki avec GTA VI')
