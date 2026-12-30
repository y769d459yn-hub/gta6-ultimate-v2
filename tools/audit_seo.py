# Audit SEO technique d'un build (docs/) : python3 audit-seo.py <docs> <sortie.json>
import os, re, json, sys, html
from collections import Counter, defaultdict
D, OUT = sys.argv[1], sys.argv[2]
BASE = 'https://gta6facile.fr/'
sm = open(os.path.join(D, 'sitemap.xml')).read()
SM = set(re.findall(r'<loc>https://gta6facile\.fr/([^<]*)</loc>', sm))
pages = {}
for root, _, fs in os.walk(D):
    if '/appli/' in root + '/' or '/admin' in root: continue
    for f in fs:
        if f != 'index.html' and not (root == D and f.endswith('.html')): continue
        p = os.path.join(root, f); rel = os.path.relpath(p, D)
        u = rel[:-10] if rel.endswith('index.html') else rel
        t = open(p, encoding='utf-8', errors='ignore').read()
        g = lambda rx: (re.search(rx, t, re.S | re.I) or [None, None])[1]
        title = html.unescape(g(r'<title>(.*?)</title>') or '')
        desc = html.unescape(g(r'<meta name="description" content="(.*?)"') or '')
        h1s = [re.sub('<[^>]+>', '', x).strip() for x in re.findall(r'<h1[^>]*>(.*?)</h1>', t, re.S)]
        robots = g(r'<meta name="robots" content="(.*?)"') or ''
        canon = g(r'<link rel="canonical" href="(.*?)"') or ''
        ld = re.findall(r'"@type"\s*:\s*"([^"]+)"', ''.join(re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)))
        body = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', t, flags=re.S)
        main = (re.search(r'<main[^>]*>(.*)</main>', body, re.S) or [None, body])[1]
        words = len(re.sub(r'<[^>]+>', ' ', html.unescape(main)).split())
        links = set()
        for h in re.findall(r'href="([^"#?]+)', main):
            if h.startswith('http') and not h.startswith(BASE): continue
            a = os.path.normpath(os.path.join(os.path.dirname(rel), h.replace(BASE, '/' * 0))) if not h.startswith(BASE) else h[len(BASE):]
            if h.startswith('/'): a = h[1:]
            a = a.replace('index.html', '').rstrip('/') ; links.add(a + '/' if a and '.' not in a.split('/')[-1] else a)
        imgs = re.findall(r'<img [^>]*>', main); noalt = sum(1 for i in imgs if 'alt=' not in i)
        pages[u] = dict(title=title, tl=len(title), desc=desc, dl=len(desc), h1=h1s, robots=robots, canon=canon, ld=sorted(set(ld)),
                        words=words, out=sorted(links), kb=round(os.path.getsize(p) / 1024), noalt=noalt, sitemap=u in SM)
inb = Counter()
for u, x in pages.items():
    for l in x['out']:
        if l != u: inb[l] += 1
for u in pages: pages[u]['in'] = inb[u]
idx = [u for u, x in pages.items() if 'noindex' not in x['robots']]
dup = lambda k: {v: us for v, us in ((v, [u for u in idx if pages[u][k] == v]) for v in set(pages[u][k] for u in idx)) if len(us) > 1}
R = {
 'pages': len(pages), 'indexables': len(idx), 'sitemap': len(SM),
 'indexables_hors_sitemap': [u for u in idx if not pages[u]['sitemap'] and u not in ('404.html', 'hors-ligne.html')],
 'sitemap_non_indexables': [u for u in SM if u in pages and 'noindex' in pages[u]['robots']],
 'sitemap_absentes': [u for u in SM if u not in pages],
 'titres_dupliques': dup('title'), 'descriptions_dupliquees': dup('desc'),
 'titre_long_>60': [(u, pages[u]['tl']) for u in idx if pages[u]['tl'] > 60],
 'titre_court_<30': [(u, pages[u]['tl']) for u in idx if pages[u]['tl'] < 30],
 'desc_longue_>160': [(u, pages[u]['dl']) for u in idx if pages[u]['dl'] > 160],
 'desc_courte_<110': [(u, pages[u]['dl']) for u in idx if pages[u]['dl'] < 110],
 'sans_h1_ou_plusieurs': [(u, len(pages[u]['h1'])) for u in idx if len(pages[u]['h1']) != 1],
 'canonical_incoherent': [(u, pages[u]['canon']) for u in idx if pages[u]['canon'] != BASE + u],
 'sans_donnees_structurees': [u for u in idx if not pages[u]['ld']],
 'types_donnees_structurees': Counter(t for u in idx for t in pages[u]['ld']).most_common(),
 'contenu_mince_<250_mots': sorted([(u, pages[u]['words']) for u in idx if pages[u]['words'] < 250], key=lambda x: x[1]),
 'orphelines_<=1_lien_entrant': sorted([(u, pages[u]['in']) for u in idx if pages[u]['in'] <= 1]),
 'peu_de_liens_entrants_<=3': len([u for u in idx if pages[u]['in'] <= 3]),
 'images_sans_alt': [(u, pages[u]['noalt']) for u in idx if pages[u]['noalt']],
 'html_lourd_>300ko': [(u, pages[u]['kb']) for u in idx if pages[u]['kb'] > 300],
 'liens_internes_casses': sorted({l for u in idx for l in pages[u]['out'] if l and not l.startswith(('assets', 'data', 'photos', 'catalogue', 'illustrations', 'favicon', 'mailto', 'tel')) and '.' not in l.split('/')[-1] and l not in pages})[:80],
}
json.dump({'synthese': {k: (v if isinstance(v, int) else len(v)) for k, v in R.items()}, 'detail': R, 'pages': pages}, open(OUT, 'w'), ensure_ascii=False, indent=1, default=list)
for k, v in R.items(): print(k, v if isinstance(v, int) else len(v))
