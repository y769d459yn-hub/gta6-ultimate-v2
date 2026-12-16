#!/usr/bin/env python3
"""Prépare les photos GTABase (reprises de GTA Life) de l'appli à partir de la sélection vérifiée
app/donnees/photos-gtabase.json.
- Véhicules : fichier d'origine copié tel quel (aucune recompression, rendus studio homogènes 16:9).
- Armes : recadrage automatique sur l'arme (fond détecté aux coins), marge homogène, format 2:1,
  sans agrandissement au-delà de la taille d'origine ; WebP qualité 88.
Usage : python3 -I app/photos-gtabase.py <dossier des images téléchargées : vehicles/ et weapons/> <sortie app/photos-gtabase>"""
import json, os, shutil, sys
from PIL import Image, ImageChops, ImageFilter

src, out = sys.argv[1], sys.argv[2]
sel = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnees', 'photos-gtabase.json'), encoding='utf8'))
for d in ('v', 'a'):
    os.makedirs(os.path.join(out, d), exist_ok=True)
manque = []

for slug, g in sel['vehicules'].items():
    f = os.path.join(src, 'vehicles', g + '.webp')
    if not os.path.exists(f): manque.append(slug); continue
    shutil.copyfile(f, os.path.join(out, 'v', slug + '.webp'))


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
    if cw > w or ch > h:  # recadrage plus grand que l'image : on garde l'image entière
        return im
    l = min(max(cx - cw // 2, 0), w - cw); t = min(max(cy - ch // 2, 0), h - ch)
    return im.crop((l, t, l + cw, t + ch))


for wid, g in sel['armes'].items():
    f = os.path.join(src, 'weapons', g + '.webp')
    if not os.path.exists(f): manque.append(wid); continue
    with Image.open(f) as im:
        r = recadre(im)
        if r.width > 900: r = r.resize((900, 450), Image.LANCZOS)
        r.save(os.path.join(out, 'a', wid + '.webp'), 'WEBP', quality=88, method=6)

octets = sum(os.path.getsize(os.path.join(out, d, x)) for d in ('v', 'a') for x in os.listdir(os.path.join(out, d)))
print(json.dumps({'vehicules': len(os.listdir(os.path.join(out, 'v'))), 'armes': len(os.listdir(os.path.join(out, 'a'))), 'manquants': manque, 'octets': octets}))
