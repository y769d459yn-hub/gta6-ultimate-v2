#!/usr/bin/env python3
"""Méga-audit lot 7 : registre repère par repère (AUDIT-CARTE.csv). Lecture seule de docs/data/carte.json et des tuiles du fond.
Pour chaque repère : identité, catégorie, précision déclarée, statut interne, source, lien de fiche (existe ?), photo, et drapeaux automatiques :
hors_bornes, isole, coord_identiques, doublon_proche, dans_l_eau (pixel du fond au niveau 5, couleur mer) sans justification (épave, pêche, plongée, bateau…),
coordonnees_inversees_probables (l'échange x/y tombe sur terre alors que la position est en mer), sous_categorie_inconnue.
Ce registre ne CONFIRME aucune position : il sépare le statut administratif (statut) du niveau de preuve (precision + source). Usage : python3 b5_carte_registre.py <racine> <sortie.csv> <resume.json>"""
import sys, os, json, csv, math, re, collections
from PIL import Image
R, OUT, RES = sys.argv[1:4]; D = os.path.join(R, 'docs'); d = json.load(open(os.path.join(D, 'data', 'carte.json')))
T = d['tuiles']; B = d['bornes']; cache = {}
def pix(x, y, z=5):
    g = 2 ** z; s = g * T['tileSize'] / T['monde']; px = (x + T['zero']) * s; py = (T['zero'] - y) * s
    tx, ty = int(px // T['tileSize']), int(py // T['tileSize']); k = (z, tx, ty)
    if k not in cache:
        f = os.path.join(D, 'tiles', str(z), f'{tx}_{ty}.webp'); cache[k] = Image.open(f).convert('RGB') if os.path.exists(f) else None
    im = cache[k]; return im.getpixel((int(px) % T['tileSize'], int(py) % T['tileSize'])) if im else None
def eau(x, y):
    p = pix(x, y)
    if p is None: return True  # pas de tuile = pleine mer
    r, g, b = p; return b > r + 40 and b > g + 10
subs = {c['id']: {s['id'] for s in c.get('sous', [])} for c in d['categories']}
F = [f['properties'] | {'x': f['geometry']['coordinates'][0], 'y': f['geometry']['coordinates'][1]} for f in d['features'] if not f['properties'].get('label')]
pos = collections.Counter((round(f['x']), round(f['y'])) for f in F)
JUST = re.compile(r'épave|naufrag|plong|pêche|poisson|bateau|sous-?marin|sous l.eau|immerg|englouti|underwater|shipwreck|fishing|boat|yacht|bouée|jet ski|ferry|île|ilot|îlot|phare|lighthouse|plate-forme|offshore|aéroglisseur|hydravion|mer|océan|baie|lac|rivière|marais|canal|port|quai|ponton|marina', re.I)
existe = lambda p: os.path.exists(os.path.join(D, p.split('#')[0].split('?')[0] + ('index.html' if p.split('#')[0].endswith('/') else '')))
grille = collections.defaultdict(list)
for f in F: grille[(int(f['x'] // 30), int(f['y'] // 30))].append(f)
rows = []; cpt = collections.Counter()
for f in F:
    fl = []
    if not (B['ouest'] <= f['x'] <= B['est'] and B['sud'] <= f['y'] <= B['nord']): fl.append('hors_bornes')
    if pos[(round(f['x']), round(f['y']))] > 1: fl.append('coord_identiques')
    gx, gy = int(f['x'] // 30), int(f['y'] // 30)
    if any(g is not f and g['cat'] == f['cat'] and g['nom'].lower() == f['nom'].lower() and math.hypot(f['x'] - g['x'], f['y'] - g['y']) < 15 for dx in (-1, 0, 1) for dy in (-1, 0, 1) for g in grille.get((gx + dx, gy + dy), [])): fl.append('doublon_proche')
    w = eau(f['x'], f['y']); texte = ' '.join(str(f.get(k) or '') for k in ('nom', 'sous', 'desc', 'zone', 'service'))
    if w and not JUST.search(texte): fl.append('eau_sans_justification')
    if w and not eau(f['y'], f['x']) and B['ouest'] <= f['y'] <= B['est'] and B['sud'] <= f['x'] <= B['nord']: fl.append('inversion_xy_possible')
    for s in (f.get('sc') or []):
        if f['cat'] in subs and subs[f['cat']] and s not in subs[f['cat']]: fl.append('sous_categorie_inconnue:' + s)
    if f.get('url') and not existe(f['url']): fl.append('lien_fiche_casse')
    if f.get('img') and not os.path.exists(os.path.join(D, f['img'])): fl.append('photo_absente')
    for x in fl: cpt[x.split(':')[0]] += 1
    rows.append({'id': f['id'], 'nom': f['nom'], 'categorie': f['cat'], 'sous': f.get('sous'), 'x': f['x'], 'y': f['y'], 'zone': f.get('zone') or '', 'precision_declaree': f['precision'],
                 'statut_interne': f['statut'], 'source': f.get('src') or 'site', 'fiche': f.get('url') or '', 'photo': f.get('img') or '', 'en_mer_selon_fond': int(w), 'drapeaux': ';'.join(fl),
                 'niveau_preuve': 'position relevée précise (source communautaire, non vérifiée en jeu)' if f['precision'] == 'exacte' else 'approximative (zone)' if f['precision'] == 'zone' else f['precision'],
                 'verification_en_jeu': 'non'})
with open(OUT, 'w', newline='') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0]), delimiter=';'); w.writeheader(); w.writerows(rows)
cats_vides = [c['id'] + ':' + s for c in d['categories'] for s in subs[c['id']] if not any(s in (f.get('sc') or []) for f in F if f['cat'] == c['id'])]
res = {'reperes': len(rows), 'drapeaux': cpt, 'en_mer': sum(r['en_mer_selon_fond'] for r in rows), 'sous_categories_sans_repere': cats_vides}
json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False)[:1500])
