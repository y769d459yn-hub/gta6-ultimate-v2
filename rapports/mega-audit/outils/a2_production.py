#!/usr/bin/env python3
"""Méga-audit, lot 1 : production (gta6facile.fr) comparée au build de main. Lecture seule (requêtes GET).
Pour chaque URL du sitemap en ligne : statut, titre, description, H1, canonical, robots, comparés au build local.
Usage : python3 a2_production.py <racine du dépôt> <dossier de sortie>"""
import sys, os, re, json, html, urllib.request, concurrent.futures as cf, time
R, OUT = sys.argv[1], sys.argv[2]; SITE = 'https://gta6facile.fr/'
A1 = json.load(open(os.path.join(OUT, 'a1-site-statique.json')))['pages']
txt = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
def get(u):
    for i in range(3):
        try:
            t0 = time.time(); r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit interne)'}), timeout=40)
            return r.status, r.read().decode('utf8', 'replace'), round(time.time() - t0, 2)
        except urllib.error.HTTPError as e: return e.code, '', 0
        except Exception as e: err = str(e)[:60]; time.sleep(2)
    return err, '', 0
sm = get(SITE + 'sitemap.xml')[1]; U = re.findall(r'<loc>([^<]+)</loc>', sm)
def fiche(u):
    st, s, t = get(u); h = s[:s.find('</head>')] if s else ''
    g = lambda p: (re.search(p, h, re.S | re.I) or [None, None])[1]
    return u, {'statut': st, 'temps_s': t, 'ko': len(s) // 1024, 'title': txt(g(r'<title>(.*?)</title>')), 'desc': html.unescape(g(r'<meta name="description" content="([^"]*)"') or ''),
               'canon': g(r'<link rel="canonical" href="([^"]*)"') or '', 'robots': g(r'<meta name="robots" content="([^"]*)"') or '',
               'h1': [txt(x) for x in re.findall(r'<h1\b[^>]*>(.*?)</h1>', s, re.S)]}
with cf.ThreadPoolExecutor(10) as ex: P = dict(ex.map(fiche, U))
ecarts = []
for u, p in P.items():
    rel = u.replace(SITE, ''); rel = rel + 'index.html' if rel == '' or rel.endswith('/') else rel
    b = A1.get(rel)
    if not b: ecarts.append((u, 'absente du build de main')); continue
    for k in ('title', 'desc', 'canon', 'robots'):
        if (p[k] or '') != (b[k] or ''): ecarts.append((u, f'{k} : en ligne « {p[k][:70]} » / main « {b[k][:70]} »'))
    if p['h1'][:1] != b['h1'][:1]: ecarts.append((u, f'h1 : en ligne {p["h1"][:1]} / main {b["h1"][:1]}'))
build_sm = set()
for rel, b in A1.items():
    if b.get('sitemap'): build_sm.add(SITE + rel.replace('index.html', ''))
res = {'urls_sitemap_en_ligne': len(U), 'statuts': {str(k): v for k, v in __import__('collections').Counter(p['statut'] for p in P.values()).items()},
       'non_200': {u: p['statut'] for u, p in P.items() if p['statut'] != 200},
       'temps_moyen_s': round(sum(p['temps_s'] for p in P.values()) / max(1, len(P)), 2), 'plus_lentes': sorted(((p['temps_s'], u) for u, p in P.items()), reverse=True)[:10],
       'ecarts_metadonnees_production_vs_main': ecarts, 'dans_sitemap_main_pas_en_ligne': sorted(build_sm - set(U)), 'en_ligne_pas_dans_sitemap_main': sorted(set(U) - build_sm)}
json.dump({'resume': res, 'pages': P}, open(os.path.join(OUT, 'a2-production.json'), 'w'), ensure_ascii=False, indent=1)
for k, v in res.items(): print(k, v if isinstance(v, (int, float, dict)) and len(str(v)) < 300 else len(v))
