#!/usr/bin/env python3
"""Méga-audit : les 55 véhicules sans page GTABase GTA 6 trouvée (b16) cherchés sur GTA Wiki (page du modèle, mention de GTA VI dans
l'infobox « Appears in » ou une section « Grand Theft Auto VI »), 1 requête / 2 s, cache. Usage : b19... <b16.json> <catalogue.json> <cache> <sortie>"""
import sys, os, re, json, html, time, urllib.request, urllib.parse
B16, CAT, C, OUT = sys.argv[1:5]; os.makedirs(C, exist_ok=True)
b16 = json.load(open(B16)); cat = {v['slug']: v for v in json.load(open(CAT))['vehicules']}
def get(u):
    f = os.path.join(C, re.sub(r'[^\w]', '_', u)[-100:] + '.html')
    if os.path.exists(f): return open(f, encoding='utf8').read()
    try: t = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit)'}), timeout=30).read().decode('utf8', 'ignore')
    except Exception as e: t = ''
    time.sleep(2); open(f, 'w', encoding='utf8').write(t); return t
res = {}
for s, r in b16.items():
    if r['nouvelle_url']: continue
    v = cat.get(s, {}); nom = v.get('nom', s); fab = v.get('fabricant', '')
    wurl = next((x['url'] for x in v.get('sources', []) if 'gta.wiki' in x.get('url', '')), None)
    modele = nom.replace(fab, '', 1).strip() if fab and nom.startswith(fab) else nom
    cands = ([wurl] if wurl else []) + ['https://gta.wiki/w/' + urllib.parse.quote(modele.replace(' ', '_').replace('’', "'"))]
    out = {'nom': nom, 'statut_presence': r['statut_presence'], 'wiki': None, 'gta_vi': False, 'extrait': ''}
    for u in dict.fromkeys(cands):
        t = get(u)
        if not t or 'There is currently no text in this page' in t: continue
        x = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))))
        ap = re.search(r'Appears in (.{0,200}?) (?:Class|Body style|Variants|Capacity|Manufacturer)', x)
        sec = x.find('Grand Theft Auto VI [ edit')
        out.update(wiki=u, gta_vi=bool((ap and 'GTA VI' in ap[1]) or sec > 0), extrait=(ap[1][:120] if ap else '') + (' | ' + x[sec:sec + 160] if sec > 0 else ''))
        break
    res[s] = out
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
import collections
print(collections.Counter((r['statut_presence'], 'page wiki' if r['wiki'] else 'sans page', 'GTA VI' if r['gta_vi'] else 'sans GTA VI') for r in res.values()))
