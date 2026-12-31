#!/usr/bin/env python3
"""Indices courts des repères P1 (lot 2 de la refonte de la carte, 31/12/2026).

Rien n'est inventé : chaque indice est déduit des données déjà publiées sur la carte.
- secteur : seulement s'il n'est pas déjà connu (champ « zone » affiché sous le titre) : secteur commun aux 5 repères voisins les plus proches
  (tous identiques, à moins de 700 unités), affiché « Secteur estimé » et marqué « déduit » dans la source ;
- repère voisin : le lieu nommé le plus proche (commerce, service, activité au nom propre)
  à moins de 150 unités, cité entre guillemets avec son type.
Les repères qui ont déjà un indice court propre ne sont pas touchés.
Usage : python3 tools/carte_indices_p1.py app/www/data/carte.json audit.csv visibles.json
"""
import csv, json, math, sys, collections, datetime

carte, audit, visibles = sys.argv[1:4]
D = json.load(open(carte))
vis = set(json.load(open(visibles))['visibles'])
F = []
for f in D['features']:
    p = dict(f['properties']); p['x'], p['y'] = f['geometry']['coordinates'][:2]; F.append(p)
by = {p['id']: p for p in F}
P1 = [r for r in csv.DictReader(open(audit, encoding='utf-8-sig'), delimiter=';')
      if r['priorite'] == 'P1' and r['besoin_p1'] != 'indice_court_existant']

CELL = 700
grille = collections.defaultdict(list)
for p in F:
    if p['id'] in vis and not p.get('label'): grille[(int(p['x'] // CELL), int(p['y'] // CELL))].append(p)
def voisins(p, r):
    gx, gy = int(p['x'] // CELL), int(p['y'] // CELL); out = []
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for q in grille.get((gx + dx, gy + dy), []):
                if q['id'] != p['id']:
                    d = math.hypot(q['x'] - p['x'], q['y'] - p['y'])
                    if d < r: out.append((d, q))
    return sorted(out, key=lambda t: t[0])

FREQ = collections.Counter((p.get('nom') or '').strip().lower() for p in F)
GENERIQUES = {'bar', 'distributeur à arracher', 'caisse jaune', 'coffre-fort', 'street food', 'station-service', 'panier de basket'}
def repere_nomme(q):
    n = (q.get('nom') or '').strip()
    if FREQ[n.lower()] > 2: return False  # nom porté par plusieurs lieux (« Café », « Vendeur de rue ») : ne permet pas de se repérer
    if q['cat'] not in ('commerces', 'services') or q.get('sous') in ('quartier', 'region'): return False
    if not n or n.lower() in GENERIQUES or n.lower() == str(q.get('sous', '')).lower(): return False
    if n.lower().startswith(('panier ', 'passerelle', 'pont saut', 'saut de cascade', 'stand de tir', 'sous le pont', 'course de drone', 'vol en rase')): return False
    return len(n) <= 40
TYPE = {'Bar': 'bar', 'Street food': 'stand de street food', 'Café et vente à emporter': 'café', 'Station-service': 'station-service',
        'Magasin à braquer': 'magasin', 'Boutique de vêtements': 'boutique', 'Restaurant': 'restaurant', 'Coiffeur': 'coiffeur',
        'Salle de sport': 'salle de sport', 'Cinéma': 'cinéma', 'Hôtel': 'hôtel'}

def secteur(p):
    if p.get('zone'): return p['zone'], 'zone du repère'
    z = [q.get('zone') for d, q in voisins(p, 700) if q.get('zone')][:5]
    if len(z) == 5 and len(set(z)) == 1: return z[0], 'déduit : 5 repères voisins du même secteur'
    return '', ''

date = datetime.date(2026, 12, 31).isoformat()
out, stats = {}, collections.Counter()
for r in P1:
    p = by.get(r['id'])
    if not p: continue
    s, s_src = secteur(p)
    lm = next((q for d, q in voisins(p, 150) if repere_nomme(q) and q.get('sous') != p.get('sous') and q['nom'].lower() not in p['nom'].lower()), None)
    morceaux, src = [], []
    if lm:
        t = TYPE.get(lm.get('sous'), '')
        morceaux.append(f"Près de « {lm['nom']} »" + (f" ({t})" if t else '')); src.append(f"repère voisin {lm['id']}")
    # secteur du champ « zone » : déjà affiché sous le titre de la fiche, donc pas répété dans l'indice ;
    # secteur déduit des voisins : affiché, toujours avec la mention « estimé » (non confirmé en jeu)
    if s and 'déduit' in s_src and s.lower() not in p['nom'].lower():
        morceaux.append(('secteur estimé ' if morceaux else 'Secteur estimé : ') + s); src.append(s_src)
    if not morceaux: stats['aucun indice fiable'] += 1; continue
    ind = ', '.join(morceaux) + '.'
    if len(ind) > 110: stats['trop long'] += 1; continue
    out[p['id']] = {'ind': ind, 'source': ' ; '.join(src), 'date': date, 'auto': 'lot2-voisinage'}
    stats['repère voisin' if lm else 'secteur estimé seul'] += 1
    if 'déduit' in s_src and s.lower() not in p['nom'].lower(): stats['dont secteur estimé'] += 1

f = 'data/carte-indices.json'
J = json.load(open(f))
J['indices'] = {k: v for k, v in J.get('indices', {}).items() if v.get('auto') != 'lot2-voisinage'} | out
J['_doc'] = ("Indices courts ajoutés aux repères (champ « ind ») ; source et date pour chacun. "
             "auto = lot2-voisinage : déduit des données de la carte par tools/carte_indices_p1.py (secteur du repère ou de 5 voisins identiques, "
             "lieu nommé à moins de 150 unités) ; aucune information extérieure.")
json.dump(J, open(f, 'w'), ensure_ascii=False, indent=1)
print(len(P1), 'P1 sans indice court ;', dict(stats))
for k in list(out)[:12]: print(k, '→', out[k]['ind'])
