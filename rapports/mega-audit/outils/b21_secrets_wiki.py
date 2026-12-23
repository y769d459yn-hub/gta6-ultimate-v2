#!/usr/bin/env python3
"""Méga-audit : les 96 entrées du dossier « secrets » rapprochées de la page GTA Wiki « Easter Eggs in GTA VI » (texte et carte intégrée).
Corroboration : un repère lié (carte) à moins de 60 unités d'un objet de la carte du wiki, ou au moins deux noms propres
(mots capitalisés ou entre guillemets) de l'entrée présents dans le texte du wiki. Sinon : non retrouvé (à vérifier, pas faux).
Usage : b21... <dossiers.json> <carte.json> <page wiki html> <sortie>"""
import sys, re, json, html, math
DOS, CARTE, WIKI, OUT = sys.argv[1:5]
t = open(WIKI, encoding='utf8').read()
x = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S)))).lower()
mk = []
for m in re.finditer(r'<div class="ext-gloopmap"[^>]*data-mw-json="([^"]*)"', t):
    mk += [k['position'] for k in json.loads(html.unescape(m.group(1))).get('markers', []) if 'position' in k]
car = {f['properties']['id']: f['geometry']['coordinates'] for f in json.load(open(CARTE))['features']}
S = [d for d in json.load(open(DOS))['dossiers'] if d['slug'] == 'secrets'][0]
VIDES = {'Vice', 'City', 'Leonida', 'Où', 'Dans', 'Le', 'La', 'Les', 'Un', 'Une', 'Prends', 'Va', 'GTA', 'Jason', 'Lucia', 'Au', 'Sur', 'En', 'Il', 'Elle', 'Ce', 'Cette', 'Pour', 'Si', 'De', 'Du', 'Des', 'Et', 'Quand', 'Après', 'Avant'}
res = []; n = {'carte du wiki': 0, 'texte du wiki': 0, 'non retrouvé': 0}
for i, sec in enumerate(S['sections']):
    for it in sec.get('items', []):
        txt = it.get('t', '') + ' ' + it.get('d', '')
        noms = {w for w in re.findall(r'«\s*([^»]{3,40}?)\s*»|"([^"]{3,40})"', txt) for w in w if w} | {w for w in re.findall(r"\b[A-Z][\w'’&-]{2,}(?: [A-Z][\w'’&-]{2,})*", txt) if w.split()[0] not in VIDES}
        trouves = sorted(w for w in noms if w.lower() in x)
        d = min((math.dist(car[it['carte']], p) for p in mk), default=1e9) if it.get('carte') in car else None
        v = 'carte du wiki' if d is not None and d < 60 else ('texte du wiki' if len(trouves) >= 2 else 'non retrouvé')
        n[v] += 1; res.append({'section': i, 'titre': it.get('t'), 'verdict': v, 'distance_carte_wiki': round(d) if d is not None and d < 1e8 else None, 'noms_retrouves': trouves[:6]})
json.dump({'bilan': n, 'detail': res}, open(OUT, 'w'), ensure_ascii=False, indent=1); print(n)
