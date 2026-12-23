"""Analyse avant import (23/12/2026) : Open GTA 6 Map contre la carte publique (docs/data/carte.json). Usage : python3 -I tools/carte_import_analyse.py <racine du dépôt> <clone de la source> <dossier contenant carte-avant.json>."""
# Analyse avant import : Open GTA 6 Map (révision récente) contre la carte publique actuelle. Aucune écriture dans le dépôt.
import json, os, sys, re, math, collections, unicodedata, difflib
CI, SRC, OUTD = sys.argv[1], sys.argv[2], sys.argv[3]
sys.path.insert(0, os.path.join(CI, 'tools'))
from traduction_carte import traduire_nom
N = json.load(open(os.path.join(SRC, 'public', 'data', 'locations.json')))
code = open(os.path.join(CI, 'tools', 'opengta6map.py')).read()
seg = code[code.index('# type d\'origine'):code.index('# formules répétées')]
g = {'L': N}; exec(seg, g); T = g['T']
EXCLUS = {'Bus stop', 'Bus Stop', 'ATM', 'EV charger', 'City / Town', 'helipad', 'Helipad', 'Cocaine Flamingo'}
A = {o['id']: o for o in json.load(open(os.path.join(CI, 'data', 'carte-ogm.json')))['lieux']}
DBL = json.load(open(os.path.join(CI, 'tools', 'carte-doublons.json')))['doublons']
FIN = json.load(open(os.path.join(CI, 'tools', 'traductions', 'noms-finition.json')))
P = [(f['geometry']['coordinates'], f['properties']) for f in json.load(open(os.path.join(OUTD, 'carte-avant.json')))['features'] if f['properties'].get('sous') != 'region']
def nz(s):
    s = unicodedata.normalize('NFKD', str(s).lower()); s = s.encode('ascii', 'ignore').decode()
    s = re.sub(r'\(.*?\)', ' ', s); return re.sub(r'[^a-z0-9]+', ' ', s).strip()
def sim(a, b): a, b = nz(a), nz(b); return difflib.SequenceMatcher(None, a, b).ratio() if a and b else 0
conv = lambda l: (round(32 * l['x'] - 16385), round(16385 - 32 * l['y']))
# index spatial simple
GRID = collections.defaultdict(list)
for c, p in P: GRID[(int(c[0] // 300), int(c[1] // 300))].append((c, p))
def voisins(pt, r):
    gx, gy = int(pt[0] // 300), int(pt[1] // 300); k = int(r // 300) + 1
    for i in range(gx - k, gx + k + 1):
        for j in range(gy - k, gy + k + 1):
            for c, p in GRID[(i, j)]:
                d = math.dist(pt, c)
                if d <= r: yield d, p
# catégorie publique réelle (le build reclasse certains types : événements → missions, easter eggs → secrets…)
PUB = collections.defaultdict(collections.Counter)
PP = {p['id']: p for c, p in P}
for i, o in A.items():
    p = PP.get('o-' + i)
    if p: PUB[(o['c'], o['s'])][(p['cat'], p.get('sous'))] += 1
def pub(cat, lab):
    c = PUB.get((cat, lab)); return c.most_common(1)[0][0] if c else (cat, lab)
GENERIQUE = lambda lab, nom: nz(nom).startswith(nz(lab)) or len(nz(nom)) < 4
res = collections.defaultdict(list); par_type = collections.defaultdict(collections.Counter)
nouveaux = []
for l in N:
    t = l.get('type', ''); lid = l['id']; pt = conv(l); cap = bool(l.get('screenshot'))
    if t in EXCLUS: k = 'hors périmètre (type exclu)'
    elif t not in T: k = 'type non pris en charge'
    elif T[t][1] == 'Carte à collectionner': k = 'outil dédié (cartes)'
    elif lid in A:
        o = A[lid]; d = math.dist(pt, (o['x'], o['y']))
        if d >= 10: k = 'position modifiée par la source' if (cap and d < 400) else 'contradiction (déplacement important ou sans capture)'
        elif nz(traduire_nom(l['name'])) != nz(o['n']) and sim(FIN.get(traduire_nom(l['name']), traduire_nom(l['name'])), o['n']) < .5: k = 'identique (nom différent à la source)'
        else: k = 'identique'
        res[k].append({'id': lid, 'type': t, 'nom': l['name'], 'dist': round(d), 'capture': cap})
        par_type[t][k] += 1; continue
    elif lid in DBL: k = 'doublon déjà écarté (carte-doublons.json)'
    else:
        cat, lab, ic = T[t]; cat, lab = pub(cat, lab); nom = FIN.get(traduire_nom(l['name'].strip()), traduire_nom(l['name'].strip()))
        best = None
        tout = min(voisins(pt, 3), key=lambda z: z[0], default=None)
        if tout: best = (-1, ('identique (reclassé ou renommé à la source)', tout[0], tout[1]))
        for d, p in ([] if best else voisins(pt, 250)):
            if p['cat'] != cat: continue
            s = sim(nom, p['nom']); same_sous = p.get('sous') == lab
            gen = GENERIQUE(lab, nom) or GENERIQUE(lab, p['nom'])
            if d <= 10 and (same_sous or s > .6): cand = ('identique (autre source)', d, p)
            elif d <= 40 and (same_sous and (gen or s > .5)): cand = ('doublon probable', d, p)
            elif d <= 250 and s > .82 and not GENERIQUE(lab, nom): cand = ('doublon probable (même nom)', d, p)
            elif d <= 80 and same_sous and (gen or s >= .5): cand = ('proche à vérifier', d, p)
            else: continue
            rang = ['identique (autre source)', 'doublon probable', 'doublon probable (même nom)', 'proche à vérifier'].index(cand[0])
            if best is None or (rang, cand[1]) < (best[0], best[1][1]): best = (rang, cand)
        if best: k = best[1][0]; ref = best[1][2]['id']; dd = round(best[1][1])
        else: k = 'nouveau' if cap else 'insuffisamment documenté (sans capture)'; ref = None; dd = None
        item = {'id': lid, 'type': t, 'nom': l['name'], 'nom_fr': nom, 'x': pt[0], 'y': pt[1], 'capture': cap, 'ref': ref, 'dist': dd}
        if k == 'nouveau': nouveaux.append((pt, lab, item))
        res[k].append(item); par_type[t][k] += 1; continue
    res[k].append({'id': lid, 'type': t, 'nom': l['name']}); par_type[t][k] += 1
# doublons internes entre nouveaux (même sous-catégorie, < 10 unités)
nouveaux.sort(key=lambda z: z[0]); garde = []
for pt, lab, it in nouveaux:
    dup = next((g2 for g2 in garde if g2[1] == lab and math.dist(g2[0], pt) <= 10), None)
    if dup:
        res['nouveau'].remove(it); it['ref'] = dup[2]['id']; res['doublon interne à la source'].append(it); par_type[it['type']]['nouveau'] -= 1; par_type[it['type']]['doublon interne à la source'] += 1
    else: garde.append((pt, lab, it))
idsN = {l['id'] for l in N}
res['obsolète (retiré de la source)'] = [{'id': i, 'nom': o['n'], 'c': o['c']} for i, o in A.items() if i not in idsN]
json.dump({'revision': os.popen(f'git -C "{SRC}" rev-parse HEAD').read().strip(), 'classes': res, 'par_type': {t: dict(c) for t, c in par_type.items()}}, open(os.path.join(OUTD, 'analyse.json'), 'w'), ensure_ascii=False, indent=1)
for k, v in sorted(res.items(), key=lambda x: -len(x[1])): print(f'{len(v):6}  {k}')
print('types non pris en charge :', collections.Counter(x['type'] for x in res['type non pris en charge']).most_common())
