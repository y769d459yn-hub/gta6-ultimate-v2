#!/usr/bin/env python3
"""Méga-audit, lot 4 : images du site (docs/) et de l'appli (app/ui/illu). Lecture seule.
Quasi-doublons visuels (empreinte dHash) entre fiches différentes = risque de mauvaise variante ; résolution des photos de fiche ;
crédits ; visuels représentatifs déclarés ; illustrations IA jamais utilisées comme photo du jeu. Usage : python3 a5_images.py <racine site> <racine appli> <sortie>"""
import sys, os, json, re, collections
from PIL import Image
R, RA, OUT = sys.argv[1:4]; D = os.path.join(R, 'docs')
def dh(p):
    try: im = Image.open(p).convert('L').resize((9, 8)); px = list(im.getdata()); return sum(1 << i for i in range(64) if px[(i // 8) * 9 + i % 8] > px[(i // 8) * 9 + i % 8 + 1])
    except Exception: return None
groupes = {}
for dossier in ('catalogue', 'photos', 'assets/pg/a', 'assets/vg', 'vignettes'):
    p = os.path.join(D, dossier)
    if os.path.isdir(p):
        for f in os.listdir(p):
            if f.endswith(('.webp', '.jpg', '.png')): groupes[f'{dossier}/{f}'] = dh(os.path.join(p, f))
H = {k: v for k, v in groupes.items() if v is not None}
ham = lambda a, b: bin(a ^ b).count('1')
nom = lambda k: re.sub(r'(-\d+)?\.(webp|jpg|png)$', '', k.split('/')[-1])
proches = []
L = sorted(H.items())
for i, (a, ha) in enumerate(L):
    for b, hb in L[i + 1:]:
        if a.split('/')[0] == b.split('/')[0] and nom(a) != nom(b) and ham(ha, hb) <= 3: proches.append((a, b, ham(ha, hb)))
# photos de fiches véhicules : résolution et crédit
cat = json.load(open(os.path.join(R, 'data', 'catalogue.json')))
pv = json.load(open(os.path.join(R, 'data', 'photos-variantes.json')))
basses = []
for f in os.listdir(os.path.join(D, 'catalogue')):
    try:
        w, h = Image.open(os.path.join(D, 'catalogue', f)).size
        if w < 640: basses.append((w, h, f))
    except Exception: pass
# illustrations IA de l'appli : jamais servies comme photo d'un élément du jeu
illu = set(os.listdir(os.path.join(RA, 'app', 'ui', 'illu'))) if os.path.isdir(os.path.join(RA, 'app', 'ui', 'illu')) else set()
illu_dans_site = [f for f in illu if os.path.exists(os.path.join(D, 'assets', 'illu', f)) or os.path.exists(os.path.join(D, 'photos', f))]
uijs = open(os.path.join(RA, 'app', 'ui', 'ui.js'), encoding='utf8').read()
res = {'images_empreintes': len(H), 'quasi_doublons_entre_elements_differents': (len(proches), proches[:60]),
       'photos_catalogue_<640px': (len(basses), sorted(basses)[:25]),
       'sans_photo_exacte_declares': len(pv.get('sans_photo_exacte', {})) if isinstance(pv, dict) else None,
       'illustrations_ia_appli': len(illu), 'illustrations_ia_presentes_dans_le_site': illu_dans_site,
       'illustrations_marquees_decoratives_dans_ui': uijs.count('class="ill') + uijs.count("'ill") }
json.dump(res, open(os.path.join(OUT, 'a5-images.json'), 'w'), ensure_ascii=False, indent=1)
for k, v in res.items(): print(k, json.dumps(v, ensure_ascii=False)[:700])
