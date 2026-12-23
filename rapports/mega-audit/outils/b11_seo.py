#!/usr/bin/env python3
"""Méga-audit lot 20 (lecture seule) : pages indexables de moins de 200 mots évaluées une par une sur leur utilité réelle pour le joueur
(données concrètes présentes : tableau/caractéristiques, liste d'étapes, image, lien carte, FAQ, données structurées), profondeur de clic depuis l'accueil,
liens internes entrants, paires de H1 identiques. Sortie : donnees/b11-seo-pages-courtes.csv + résumé. Usage : python3 b11_seo.py <racine> <a1.json> <sortie.csv> <resume.json>"""
import sys, os, re, json, csv, collections, posixpath
def res_(base, h):
    if h.startswith(('http', 'mailto', 'tel', 'javascript', 'data:')): return None
    if h.startswith('https://gta6facile.fr/'): h = '/' + h[len('https://gta6facile.fr/'):]
    u = posixpath.normpath(posixpath.join('/' + posixpath.dirname(base), h)).lstrip('/')
    u = '' if u == '.' else u
    return re.sub(r'index\.html$', '', u if (u.endswith('/') or u == '' or '.' in u.split('/')[-1]) else u + '/')
R, A1, OUT, RES = sys.argv[1:5]; D = os.path.join(R, 'docs'); P = json.load(open(A1))['pages']
liens = collections.defaultdict(set); html_ = {}
U = lambda p: re.sub(r'index\.html$', '', p)
for p in P:
    f = os.path.join(D, p)
    if not os.path.exists(f): continue
    t = open(f, encoding='utf8').read(); html_[p] = t
    main = t.split('<main', 1)[-1]
    for h in re.findall(r'href="([^"#?]+)', main):
        u = res_(p, h)
        if u is not None: liens[u].add(p)
# profondeur (BFS depuis l'accueil, tous liens du document)
G = {U(p): {res_(p, h) for h in re.findall(r'href="([^"#?]+)', t)} - {None} for p, t in html_.items()}
PU = {U(p) for p in P}
prof = {'': 0}; q = ['']
while q:
    u = q.pop(0)
    for v in G.get(u, ()):
        if v in PU and v not in prof: prof[v] = prof[u] + 1; q.append(v)
rows = []
for p, x in P.items():
    if 'noindex' in (x.get('robots') or '') or x['mots'] >= 200 or p not in html_: continue
    t = html_[p]; main = t.split('<main', 1)[-1]
    util = [k for k, rx in [('caracteristiques', r'<dl|<table|class="[^"]*(spec|caract|stats)'), ('etapes', r'<ol'), ('image', r'<img[^>]+(catalogue|photos|vignettes)'), ('lien_carte', r'href="/carte/\?'), ('faq', r'FAQPage'), ('video', r'<video|youtube')] if re.search(rx, main if k != 'faq' else t)]
    rub = p.split('/')[0] or 'accueil'
    avis = 'utile (fiche de données courte mais complète)' if len(util) >= 3 else 'à enrichir (peu de données concrètes)' if len(util) <= 1 else 'utile mais mince'
    rows.append({'page': p, 'rubrique': rub, 'mots': x['mots'], 'title': x['title'], 'elements_utiles': ','.join(util), 'liens_entrants': len(liens.get(U(p), ())), 'profondeur': prof.get(U(p), 'inaccessible'), 'avis': avis})
with open(OUT, 'w', newline='') as fh: w = csv.DictWriter(fh, fieldnames=list(rows[0]), delimiter=';'); w.writeheader(); w.writerows(rows)
h1 = collections.defaultdict(list)
for p, x in P.items():
    if 'noindex' not in (x.get('robots') or '') and x['h1']: h1[x['h1'][0].strip().lower()].append(p)
res = {'pages_courtes': len(rows), 'avis': collections.Counter(r['avis'] for r in rows), 'par_rubrique': collections.Counter(r['rubrique'] for r in rows),
       'profondeur_max': max((v for v in prof.values()), default=0), 'pages_indexables_inaccessibles_depuis_accueil': [p for p, x in P.items() if U(p) not in prof and 'noindex' not in (x.get('robots') or '')][:30],
       'h1_identiques': {k: v for k, v in h1.items() if len(v) > 1}, 'profondeur_repartition': collections.Counter(prof.values())}
json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False)[:2500])
