#!/usr/bin/env python3
"""Lot 27 : relecture rédactionnelle automatique page par page (texte visible du <main>), par lots de 25 pages.
Contrôles : valeurs techniques affichées (undefined, NaN, null, [object), mots doublés, ponctuation fautive, guillemets
français non appariés, phrases restées en anglais (≥ 7 mots anglais courants d'affilée), titres vides, marqueurs TODO.
Usage : b27 <docs> <sortie json>"""
import sys, re, glob, html, json, os, collections
DOCS, OUT = sys.argv[1:3]
EN = set('the and of to in is it you that for with on as are this be at or by from your can an will if not but all when there has have they their its one which more after before into out up get just then also where only use can\'t don\'t you\'ll it\'s'.split())
def texte(h):
    m = re.search(r'<main[^>]*>(.*)</main>', h, re.S); h = m.group(1) if m else h
    h = re.sub(r'<(script|style|svg|template)[^>]*>.*?</\1>', ' ', h, flags=re.S)
    h = re.sub(r'</?(a|span|b|i|em|strong|small|abbr|sup|sub|mark|time|code)\b[^>]*>', '', h)  # balises en ligne : pas d'espace ajouté
    h = re.sub(r'<(button|small)[^>]*>.*?</\1>', ' | ', h, flags=re.S)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' | ', h))).strip()
pages = sorted(glob.glob(os.path.join(DOCS, '**', 'index.html'), recursive=True))
res = {}; C = collections.Counter()
for f in pages:
    h = open(f, encoding='utf8').read()
    if 'http-equiv="refresh"' in h[:3000]: continue
    p = os.path.relpath(os.path.dirname(f), DOCS) + '/'; t = texte(h); a = []
    for m in re.finditer(r'\b(undefined|NaN|null|\[object \w+\])\b', t): a.append(('valeur technique', t[max(0, m.start()-40):m.end()+30]))
    for m in re.finditer(r'\b(\w{2,}) \1\b', t, re.I):
        if m.group(1).lower() not in ('nous', 'vous', 'tout', 'bora', 'pas', 'mm', 'ha', 'non', 'bye', 'ho', 'ya') and not m.group(1).isdigit(): a.append(('mot doublé', t[max(0, m.start()-40):m.end()+30]))
    for m in re.finditer(r'[^\s|] [,.](?!\d)|,,|(?<!\.)\.\.(?!\.)|!\.|\?\.', t): a.append(('ponctuation', t[max(0, m.start()-40):m.end()+30]))
    if t.count('«') != t.count('»'): a.append(('guillemets non appariés', f"« {t.count('«')} / » {t.count('»')}"))
    w = re.findall(r"[A-Za-z']+|\S", t); run = 0
    for i, x in enumerate(w):
        run = run + 1 if x.lower() in EN or (x.isalpha() and x.isascii() and run and x[0].islower()) else 0
        if run == 7: a.append(('phrase en anglais ?', ' '.join(w[max(0, i-10):i+6])))
    for m in re.finditer(r'<h([1-4])[^>]*>\s*</h\1>', h): a.append(('titre vide', m.group(0)[:60]))
    if re.search(r'\b(TODO|FIXME|XXX|Lorem)\b', t): a.append(('marqueur de travail', ''))
    if a: res[p] = a
    for k, _ in a: C[k] += 1
lots = [pages[i:i+25] for i in range(0, len(pages), 25)]
json.dump({'pages': len(pages), 'lots': len(lots), 'bilan': dict(C), 'pages_signalees': len(res), 'detail': res}, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(len(pages), 'pages,', len(lots), 'lots ;', len(res), 'pages signalées ;', dict(C))
