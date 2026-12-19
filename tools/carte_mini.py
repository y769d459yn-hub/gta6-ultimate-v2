#!/usr/bin/env python3
"""Miniatures des repères de la carte (src/carte-mini/), tirées des photos déjà publiées.

Aucune nouvelle image : réduction 192 x 108 (WebP) de la photo affichée dans la fenêtre du repère,
pour que la carte n'ait pas à décoder des photos de 960 à 1920 px (mémoire, fluidité sur iPhone).
Repères concernés : armes (photo de la variante exacte, sinon de l'arme standard) et véhicules dont la photo
montre le bon modèle et la bonne version (pas de « Modèle standard : pas cette livrée spéciale », pas de rendu 3D).
Usage : node scripts/build.mjs && python3 tools/carte_mini.py   (puis rebuild)
"""
import json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 192, 108

def eligible(p):
    img = p.get('img') or ''
    if p.get('cat') == 'armes':
        return img.startswith('photos/armes/')
    if p.get('cat') == 'vehicules':
        if not img or p.get('img3d') or not (img.startswith('catalogue/') or img.startswith('photos/') or img.startswith('variantes/')): return False
        return p.get('imgT') == 'exacte' or p.get('imgNote') == 'Photo du modèle standard' or not p.get('imgNote')
    return False

def main():
    feats = json.load(open(os.path.join(ROOT, 'docs', 'data', 'carte.json')))['features']
    imgs = sorted({f['properties']['img'] for f in feats if eligible(f['properties'])})
    faits = 0
    for img in imgs:
        src = os.path.join(ROOT, 'src', img)
        dst = os.path.join(ROOT, 'src', 'carte-mini', img)
        if not os.path.exists(src): print('absente :', img); continue
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): continue
        im = Image.open(src).convert('RGB'); w, h = im.size
        zoom = 1.12 if img.startswith('photos/armes/') else 1.0   # armes : léger resserrage (fond uni autour de l'arme)
        cw = min(w / zoom, h / zoom * W / H); ch = cw * H / W
        x0, y0 = (w - cw) / 2, (h - ch) / 2
        im = im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch))).resize((W, H), Image.LANCZOS)
        os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=72, method=6); faits += 1
    print(f'{len(imgs)} miniatures de repère ({faits} générées)')

if __name__ == '__main__': main()
