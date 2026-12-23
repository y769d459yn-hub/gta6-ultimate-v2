#!/usr/bin/env python3
"""Méga-audit, lot 3 : contrôle exhaustif des 8 178 repères de la carte (docs/data/carte.json construit depuis main). Lecture seule.
Hors zone, coordonnées identiques, doublons proches, statut et précision, sources, liens vers les fiches, photos et miniatures,
sous-catégories inconnues, régions. Usage : python3 a3_carte.py <racine> <sortie>"""
import sys, os, json, collections, math, re
R, OUT = sys.argv[1], sys.argv[2]; D = os.path.join(R, 'docs'); d = json.load(open(os.path.join(D, 'data', 'carte.json')))
B = d['bornes']; cats = {c['id']: c for c in d['categories']}; subs = {c['id']: {s['id'] for s in c.get('sous', [])} for c in d['categories']}
F = [f['properties'] | {'x': f['geometry']['coordinates'][0], 'y': f['geometry']['coordinates'][1]} for f in d['features']]
M = [f for f in F if not f.get('label')]
existe = lambda p: os.path.exists(os.path.join(D, p.split('?')[0].split('#')[0] + ('index.html' if p.endswith('/') or p == '' else '')))
xs = sorted(f['x'] for f in M); ys = sorted(f['y'] for f in M); q = lambda L, p: L[int((len(L) - 1) * p)]
env = (q(xs, .005), q(xs, .995), q(ys, .005), q(ys, .995))
pb = collections.defaultdict(list)
for f in M:
    if not (B['ouest'] <= f['x'] <= B['est'] and B['sud'] <= f['y'] <= B['nord']): pb['hors_bornes_de_la_carte'].append(f['id'])
    elif not (env[0] - 300 <= f['x'] <= env[1] + 300 and env[2] - 300 <= f['y'] <= env[3] + 300): pb['isole_loin_de_leonida'].append(f['id'])
    if not f['nom'] or re.search(r'undefined|null|NaN', str(f['nom'])): pb['nom_absent_ou_parasite'].append(f['id'])
    if f['cat'] not in cats: pb['categorie_inconnue'].append(f['id'])
    if f.get('url') and not existe(f['url']): pb['lien_fiche_casse'].append(f'{f["id"]} → {f["url"]}')
    for k in ('img', 'th'):
        if f.get(k) and not os.path.exists(os.path.join(D, f[k])): pb[f'{k}_absente'].append(f'{f["id"]} → {f[k]}')
    if f.get('img') and not f.get('imgCredit'): pb['photo_sans_credit'].append(f['id'])
    if not f.get('src'): pb['sans_source_interne'].append(f['id'])
# coordonnées identiques et doublons proches (même catégorie, même nom, < 15 unités)
pos = collections.defaultdict(list)
for f in M: pos[(round(f['x']), round(f['y']))].append(f)
memes = [[g['id'] for g in L] for L in pos.values() if len(L) > 1]
grille = collections.defaultdict(list)
for f in M: grille[(int(f['x'] // 30), int(f['y'] // 30))].append(f)
proches = set()
for (gx, gy), L in grille.items():
    voisins = [g for dx in (-1, 0, 1) for dy in (-1, 0, 1) for g in grille.get((gx + dx, gy + dy), [])]
    for f in L:
        for g in voisins:
            if f['id'] < g['id'] and f['cat'] == g['cat'] and f['nom'].lower() == g['nom'].lower() and math.hypot(f['x'] - g['x'], f['y'] - g['y']) < 15 and not f.get('dbl') and not g.get('dbl'):
                proches.add((f['id'], g['id'], f['nom']))
res = {
 'reperes': len(M), 'etiquettes_regions': len(F) - len(M), 'par_categorie': collections.Counter(f['cat'] for f in M).most_common(),
 'statut': collections.Counter(f['statut'] for f in M).most_common(), 'precision': collections.Counter(f['precision'] for f in M).most_common(),
 'source': collections.Counter(f.get('src') for f in M).most_common(), 'avec_lien_fiche': sum(1 for f in M if f.get('url')),
 'avec_photo': sum(1 for f in M if f.get('img')), 'avec_miniature': sum(1 for f in M if f.get('th')), 'sans_region': sum(1 for f in M if not f.get('region')),
 'enveloppe_99pc': env, 'problemes': {k: (len(v), v[:15]) for k, v in pb.items()},
 'coordonnees_identiques_groupes': (len(memes), memes[:20]), 'doublons_meme_nom_moins_15u': (len(proches), sorted(proches)[:30]),
 'marques_doublon_dbl': sum(1 for f in M if f.get('dbl')),
}
json.dump(res, open(os.path.join(OUT, 'a3-carte.json'), 'w'), ensure_ascii=False, indent=1)
for k, v in res.items(): print(k, json.dumps(v, ensure_ascii=False)[:260])
