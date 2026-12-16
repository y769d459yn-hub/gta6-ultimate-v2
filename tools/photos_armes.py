#!/usr/bin/env python3
"""Prépare les photos des armes du site (src/photos/armes/, versionné depuis la publication du 16/12) à partir de la sélection data/photos-armes.json.
Recadrage identique à l'appli (app/photos-gtabase.py) : arme détourée du fond, marge homogène, format 2:1, WebP qualité 88.
Usage : python3 -I tools/photos_armes.py <dossier des images téléchargées (fichiers <slug GTA Life>.webp)>"""
import json, os, sys
from PIL import Image, ImageChops, ImageFilter

RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = sys.argv[1]
sel = json.load(open(os.path.join(RACINE, 'data', 'photos-armes.json'), encoding='utf8'))
out = os.path.join(RACINE, 'src', 'photos', 'armes')
os.makedirs(os.path.join(out, 'v'), exist_ok=True)


def recadre(im):
    im = im.convert('RGB'); w, h = im.size
    coins = [im.getpixel(p) for p in ((2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3))]
    fond = tuple(sorted(c[i] for c in coins)[1] for i in range(3))
    if sum(fond) > 300:  # fond clair texturé avec vignettage : fond estimé par flou, objet = écart local
        ref = im.filter(ImageFilter.BoxBlur(30))
        diff = ImageChops.difference(im, ref).convert('L').point(lambda x: 255 if x > 45 else 0).filter(ImageFilter.MinFilter(5))
    else:
        diff = ImageChops.difference(im, Image.new('RGB', im.size, fond)).convert('L').point(lambda x: 255 if x > 34 else 0)
    bb = diff.getbbox()
    if not bb: return im
    x0, y0, x1, y1 = bb; cw, ch = x1 - x0, y1 - y0
    m = int(max(cw, ch) * 0.08); cw += 2 * m; ch += 2 * m
    if cw < 2 * ch: cw = 2 * ch
    else: ch = cw // 2
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    if cw > w or ch > h: return im
    l = min(max(cx - cw // 2, 0), w - cw); t = min(max(cy - ch // 2, 0), h - ch)
    return im.crop((l, t, l + cw, t + ch))


manque = []
import shutil
shutil.rmtree(out); os.makedirs(os.path.join(out, 'v'))
for cle, sous, larg in (('armes', '', 900), ('variantes', 'v', 600)):
    for wid, g in sel[cle].items():
        f = os.path.join(src, g + '.webp')
        if not os.path.exists(f): manque.append(wid); continue
        with Image.open(f) as im:
            r = im.convert('RGB') if wid in sel.get('sans_recadrage', []) else recadre(im)
            if r.width > larg: r = r.resize((larg, larg // 2), Image.LANCZOS)
            r.save(os.path.join(out, sous, (sel.get('fichiers', {}).get(wid, wid) if cle == 'armes' else wid) + '.webp'), 'WEBP', quality=88, method=6)
octets = sum(os.path.getsize(os.path.join(dp, x)) for dp, _, fs in os.walk(out) for x in fs)
print(json.dumps({'armes': len([x for x in os.listdir(out) if x.endswith('.webp')]), 'variantes': len(os.listdir(os.path.join(out, 'v'))), 'manquants': manque, 'octets': octets}))
