#!/usr/bin/env python3
"""Vignettes légères des galeries de l'appli (véhicules) : 480 px de large, WebP.
Les grilles affichent des cartes d'environ 200 px : décoder l'image du catalogue (960 à 1280 px) pour chacune
coûte de la mémoire et ralentit le défilement. La fiche garde l'image du catalogue (pleine qualité).
Usage : python3 app/vignettes-ui.py <app/www>   (lit assets/ui-donnees.json, écrit assets/vg/<slug>.webp)"""
import json, os, sys
from PIL import Image

www = sys.argv[1]
d = json.load(open(os.path.join(www, 'assets', 'ui-donnees.json'), encoding='utf8'))
dest = os.path.join(www, 'assets', 'vg'); os.makedirs(dest, exist_ok=True)
n = octets = 0
for v in d['vehicules']:
    src = ('assets/pg/v/' + v['s'] + '.webp') if v.get('pg') else v.get('ip') or (('catalogue/' + v['im']) if v.get('im') else None)
    if not src or not os.path.exists(os.path.join(www, src)):
        continue
    with Image.open(os.path.join(www, src)) as im:
        im = im.convert('RGB')
        if im.width > 480:
            im = im.resize((480, round(im.height * 480 / im.width)), Image.LANCZOS)
        p = os.path.join(dest, v['s'] + '.webp'); im.save(p, 'WEBP', quality=74, method=6)
    n += 1; octets += os.path.getsize(p)
print(json.dumps({'vignettes': n, 'octets': octets}))
