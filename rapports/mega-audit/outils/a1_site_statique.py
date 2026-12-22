#!/usr/bin/env python3
"""Méga-audit, lot 1 : inventaire et contrôle statique du site construit (docs/ issu de main), en lecture seule.
Pages, métadonnées SEO, structure Hn, liens internes, pages orphelines, doublons, contenus courts, images (absentes, doublons,
poids, dimensions, alt), données structurées. Usage : python3 a1_site_statique.py <racine du dépôt> <dossier de sortie>"""
import sys, os, re, json, hashlib, html, collections
from urllib.parse import urljoin, urlparse, unquote
from PIL import Image
R, OUT = sys.argv[1], sys.argv[2]; D = os.path.join(R, 'docs'); os.makedirs(OUT, exist_ok=True)
txt = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
pages = {}
for dp, dn, fn in os.walk(D):
    for f in fn:
        if f.endswith('.html'): pages[os.path.relpath(os.path.join(dp, f), D)] = None
sm = open(os.path.join(D, 'sitemap.xml'), encoding='utf8').read()
SITE = 'https://gta6facile.fr/'
smu = [u.replace(SITE, '') for u in re.findall(r'<loc>([^<]+)</loc>', sm)]
sm_files = set((u + 'index.html') if (u == '' or u.endswith('/')) else u for u in smu)
info, inbound = {}, collections.Counter(); manquants = collections.defaultdict(set); imgs_ref = collections.defaultdict(set); alts = []
for rel in pages:
    s = open(os.path.join(D, rel), encoding='utf8', errors='replace').read()
    head = s[:s.find('</head>')] if '</head>' in s else s[:6000]
    body = s[s.find('<body'):] if '<body' in s else s
    main = re.sub(r'<(script|style|nav|footer|header)\b.*?</\1>', ' ', body, flags=re.S)
    g = lambda p: (re.search(p, head, re.S | re.I) or [None, None])[1]
    i = {'title': txt(g(r'<title>(.*?)</title>')), 'desc': html.unescape(g(r'<meta name="description" content="([^"]*)"') or ''),
         'canon': g(r'<link rel="canonical" href="([^"]*)"') or '', 'robots': g(r'<meta name="robots" content="([^"]*)"') or '',
         'h1': [txt(x) for x in re.findall(r'<h1\b[^>]*>(.*?)</h1>', body, re.S)], 'h2': len(re.findall(r'<h2\b', body)), 'h3': len(re.findall(r'<h3\b', body)),
         'mots': len(txt(main).split()), 'ld': re.findall(r'"@type"\s*:\s*"([A-Za-z]+)"', s), 'sitemap': rel in sm_files}
    # ordre des titres : un h3 avant tout h2 (hors en-tête/pied)
    hs = re.findall(r'<h([1-6])\b', main); i['saut_hn'] = any(int(b) - int(a) > 1 for a, b in zip(hs, hs[1:]))
    base = urljoin('https://x/', rel)
    for m in re.finditer(r'(href|src)="([^"#?]+)', body):
        u = m.group(2)
        if re.match(r'^(https?:|mailto:|tel:|data:|javascript:|//)', u):
            if u.startswith(SITE): u = '/' + u[len(SITE):]
            else: continue
        p = unquote(urlparse(urljoin(base, u)).path).lstrip('/')
        f = os.path.join(D, p)
        if p == '' or p.endswith('/'): f = os.path.join(f, 'index.html'); p = p + 'index.html'
        elif os.path.isdir(f): f = os.path.join(f, 'index.html'); p = p + '/index.html'
        if not os.path.exists(f): manquants[p].add(rel)
        elif p.endswith('.html') and p != rel and m.group(1) == 'href': inbound[p] += 1
        if m.group(1) == 'src' and re.search(r'\.(webp|png|jpe?g|gif|svg|avif)$', p, re.I): imgs_ref[p].add(rel)
    for m in re.finditer(r'<img\b[^>]*>', body):
        if not re.search(r'\balt="[^"]', m.group(0)) and 'aria-hidden' not in m.group(0) and 'alt=""' not in m.group(0): alts.append(rel)
    info[rel] = i
# images du site
IM = {}; h2f = collections.defaultdict(list)
for dp, dn, fn in os.walk(D):
    for f in fn:
        if re.search(r'\.(webp|png|jpe?g|gif|avif)$', f, re.I):
            p = os.path.join(dp, f); rel = os.path.relpath(p, D); b = open(p, 'rb').read(); h = hashlib.md5(b).hexdigest(); h2f[h].append(rel)
            try: w, hh = Image.open(p).size
            except Exception: w = hh = 0
            IM[rel] = {'ko': len(b) // 1024, 'w': w, 'h': hh}
idx = [p for p in info if p.endswith('index.html')]
indexables = [p for p, i in info.items() if 'noindex' not in i['robots']]
dup = lambda k: {v: ps for v, ps in collections.defaultdict(list, {}).items()}
def doublons(k):
    d = collections.defaultdict(list)
    for p, i in info.items():
        if 'noindex' in i['robots']: continue
        v = i[k][0] if k == 'h1' and i[k] else (i[k] if k != 'h1' else '')
        if v: d[v].append(p)
    return {v: ps for v, ps in d.items() if len(ps) > 1}
res = {
 'volumes': {'pages_html': len(pages), 'indexables': len(indexables), 'noindex': len(pages) - len(indexables), 'urls_sitemap': len(smu),
   'images_fichiers': len(IM), 'images_mo': round(sum(x['ko'] for x in IM.values()) / 1024, 1), 'images_referencees_html': len(imgs_ref)},
 'sitemap_absents_du_build': sorted(u for u in sm_files if u not in pages),
 'indexables_hors_sitemap': sorted(p for p in indexables if p not in sm_files and not p.startswith(('admin', '404', 'appli/'))),
 'sitemap_mais_noindex': sorted(p for p in sm_files if p in info and 'noindex' in info[p]['robots']),
 'liens_internes_casses': {k: sorted(v)[:5] for k, v in sorted(manquants.items())},
 'orphelines_indexables': sorted(p for p in indexables if inbound[p] == 0 and p != 'index.html'),
 'titre_absent': [p for p in indexables if not info[p]['title']], 'desc_absente': [p for p in indexables if not info[p]['desc']],
 'h1_absent_ou_multiple': {p: len(info[p]['h1']) for p in indexables if len(info[p]['h1']) != 1},
 'canonical_absent': [p for p in indexables if not info[p]['canon']],
 'canonical_autre_page': {p: info[p]['canon'] for p in indexables if info[p]['canon'] and info[p]['canon'].replace(SITE, '') not in (p.replace('index.html', ''), p)},
 'titres_longs_>65': sum(len(info[p]['title']) > 65 for p in indexables), 'titres_courts_<25': [p for p in indexables if 0 < len(info[p]['title']) < 25],
 'desc_longues_>165': sum(len(info[p]['desc']) > 165 for p in indexables), 'desc_courtes_<70': [p for p in indexables if 0 < len(info[p]['desc']) < 70],
 'titres_doublons': doublons('title'), 'desc_doublons': doublons('desc'), 'h1_doublons': doublons('h1'),
 'contenu_court_<200_mots': sorted((info[p]['mots'], p) for p in indexables if info[p]['mots'] < 200),
 'sauts_hn': [p for p in indexables if info[p]['saut_hn']], 'sans_h2': [p for p in indexables if info[p]['h2'] == 0],
 'sans_donnees_structurees': [p for p in indexables if not info[p]['ld']],
 'types_donnees_structurees': collections.Counter(t for p in indexables for t in set(info[p]['ld'])).most_common(),
 'images_sans_alt': collections.Counter(alts).most_common(30),
 'images_lourdes_>400ko': sorted(((v['ko'], k) for k, v in IM.items() if v['ko'] > 400), reverse=True),
 'images_petites_<320px_referencees': sorted(k for k in imgs_ref if k in IM and 0 < IM[k]['w'] < 320 and not re.search(r'(icon|logo|favicon|vign|th/|mini|/vg/|-160|-200|-240|-320|tuiles)', k)),
 'images_doublons_octets': [v for v in h2f.values() if len(v) > 1],
 'images_non_referencees_html': len([k for k in IM if k not in imgs_ref]),
}
json.dump({'resume': res, 'pages': info}, open(os.path.join(OUT, 'a1-site-statique.json'), 'w'), ensure_ascii=False, indent=1)
for k, v in res.items():
    n = v if isinstance(v, (int, float)) else len(v)
    print(f'{k}: {n if not isinstance(v, dict) or k != "volumes" else v}')
