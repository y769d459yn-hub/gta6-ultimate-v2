#!/usr/bin/env python3
"""Méga-audit lot 5 : pages armes GTA 6 de GTABase (liste /gta-6/weapons/, 1 requête / 2 s, cache local, sans contournement).
Extrait nom, fabricant, classe, prix, capacité, déblocage, nécessaire au 100 %. Usage : python3 b3_gtabase_armes.py <cache> <sortie.json>"""
import sys, os, re, html, json, time, urllib.request
C, OUT = sys.argv[1:3]; slugs = open(os.path.join(C, 'slugs.txt')).read().split(); res = {}
def lab(x, k): m = re.search(r'\|' + re.escape(k) + r'\|([^|]+)', x); return m.group(1).strip() if m else None
for s in slugs:
    f = os.path.join(C, s + '.html')
    if not os.path.exists(f):
        try: t = urllib.request.urlopen(urllib.request.Request('https://www.gtabase.com/gta-6/weapons/' + s, headers={'User-Agent': 'Mozilla/5.0 (audit de fiabilite, lecture seule)'}), timeout=30).read().decode('utf8', 'ignore')
        except Exception as e: t = ''
        open(f, 'w').write(t); time.sleep(2)
    t = open(f, encoding='utf8', errors='ignore').read()
    if not t: res[s] = {'erreur': 1}; continue
    x = html.unescape(re.sub(r'<[^>]+>', '|', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))); x = '|' + re.sub(r'\s*\|[\s|]*', '|', x)
    ti = (re.search(r'<title>([^<|]*)', t) or [None, ''])[1].replace('&amp;', '&').strip()
    res[s] = {'nom': ti, 'fabricant': lab(x, 'Manufacturer'), 'classe': lab(x, 'Weapon Class'), 'prix': lab(x, 'Price'), 'capacite': lab(x, 'Ammo Capacity'), 'deblocage': lab(x, 'Unlock'),
              'requis_100': lab(x, 'Required for 100%'), 'modifiable': lab(x, 'Modifications'), 'variante_de': lab(x, 'Variant / Conversion of') or lab(x, 'Base Weapon')}
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1); print(len(res), 'pages armes')
