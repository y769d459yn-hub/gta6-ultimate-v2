#!/usr/bin/env python3
"""Méga-audit : les 32 véhicules de l'appli absents du catalogue principal (fiches spéciales) comparés à la fiche GTA 6 de GTABase
(format /gta-6/vehicles/<modèle>, 1 requête / 2 s, cache). Page acceptée seulement si son H1 contient le modèle. Champs : places, constructeur,
transmission, poids, rapports, inspiration. Usage : python3 b18... <racine> <ui-donnees.json> <cache> <sortie.json>"""
import sys, os, re, json, time, html, urllib.request, unicodedata
R, UI, C, OUT = sys.argv[1:5]; os.makedirs(C, exist_ok=True)
cat = json.load(open(os.path.join(R, 'data/catalogue.json'))); base = {v['slug'] for v in cat['vehicules']}; F = cat.get('fiches', {})
corr = json.load(open(os.path.join(R, 'data/catalogue-correctifs.json')))['vehicules']
ui = {v['s']: v for v in json.load(open(UI))['vehicules']}
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', html.unescape(s or '')).encode('ascii', 'ignore').decode().lower())
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower().replace("'", '').replace('’', '')).strip('-')
def get(u):
    f = os.path.join(C, re.sub(r'[^\w]', '_', u)[-110:] + '.html')
    if os.path.exists(f): t = open(f, encoding='utf8').read(); return t
    try: t = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (audit)'}), timeout=30).read().decode('utf8', 'ignore')
    except Exception: t = ''
    time.sleep(2); open(f, 'w', encoding='utf8').write(t); return t
TR = {'RWD': 'propulsion', 'FWD': 'traction', 'AWD': 'quatre roues motrices', '4WD': 'quatre roues motrices', '4X4': 'quatre roues motrices'}
res = {}
for s, v in ui.items():
    if s in base: continue
    fi = {**F.get(s, {}), **corr.get(s, {})}; nom = v.get('n') or s; fab = v.get('f') or fi.get('fabricant') or ''
    noms = [n for n in [fi.get('modele'), nom.replace(fab, '').strip(), s.split('-', 1)[-1] if '-' in s else s, s] if n]
    r = {'nom': nom, 'page': None}
    for n in dict.fromkeys(slug(n) for n in noms):
        u = f'https://www.gtabase.com/gta-6/vehicles/{n}'; t = get(u)
        if not t: continue
        h1 = html.unescape(re.sub(r'<[^>]+>', '', (re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S) or [None, ''])[1])).strip()
        if not any(norm(m) and norm(m) in norm(h1) for m in noms): continue
        x = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))))
        g = lambda rx: (re.search(rx, x) or [None, None])[1]
        gb = {'places': g(r'Seats (\d+)'), 'constructeur': g(r'Manufacturer ([A-Z][\w\-& ]{1,20}?) (?:Style|Vehicle|Seats|Model|Era)'), 'transmission': TR.get((g(r'Drive Train (\w+)') or '').upper()),
              'poids': g(r'Weight ([\d,]+) KG'), 'rapports': g(r'Gears (\d+)'), 'inspiration': g(r'Based on \(Real Life\) (.{3,70}?) (?:Model ID|Fuel|Required|Vehicle)')}
        nous = {'places': fi.get('places') or (str(v['pl']) if v.get('pl') else None), 'constructeur': fab or None, 'transmission': fi.get('transmission') or v.get('tr'), 'poids': fi.get('poids'), 'rapports': fi.get('rapports'), 'inspiration': fi.get('inspiration') or v.get('ins')}
        cmp = {}
        for k in gb:
            a, b = nous.get(k), gb.get(k)
            if not a or not b: cmp[k] = 'non comparable'; continue
            na, nb = re.sub(r'\D', '', str(a)), re.sub(r'\D', '', str(b))
            same = (na == nb) if k in ('places', 'poids', 'rapports') else (norm(a) == norm(b) or norm(b) in norm(a) or norm(a) in norm(b))
            cmp[k] = 'Confirmée' if same else f'Contradictoire : nous {a} / GTABase {b}'
        r = {'nom': nom, 'page': u, 'titre': h1[:80], 'nous': nous, 'gtabase': gb, 'comparaison': cmp}; break
    res[s] = r
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(len(res), 'fiches ;', sum(1 for r in res.values() if r['page']), 'pages GTABase trouvées')
for s, r in res.items():
    if r['page']: print(s, {k: v for k, v in r['comparaison'].items() if v != 'Confirmée' and v != 'non comparable'})
    else: print(s, '— aucune page')
