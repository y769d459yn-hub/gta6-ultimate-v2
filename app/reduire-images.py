#!/usr/bin/env python3
"""Réduit les images embarquées dans l'appli (app/www) à 1280 px de large au plus.
Usage : python3 app/reduire-images.py <app/www> <largeur> <dossier> [<dossier>...]
Ne touche jamais docs/ (le site garde ses images d'origine). Écrit sur la sortie
standard un JSON {rel: {"sha256", "taille", "largeur"}} des images réduites."""
import hashlib, io, json, os, sys
from PIL import Image

www, largeur, dossiers = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
Q = int(os.environ.get('QUALITE_WEBP', '82'))  # 78 pour l'appli : écart moyen 1,2 dB (PSNR 39 dB), invisible sur téléphone, −14 %
out = {}
for d in dossiers:
    base = os.path.join(www, d)
    if not os.path.isdir(base):
        continue
    for racine, _, noms in os.walk(base):
        for n in sorted(noms):
            if not n.lower().endswith(('.webp', '.jpg', '.jpeg', '.png')):
                continue
            p = os.path.join(racine, n)
            with Image.open(p) as im:
                if im.width <= largeur:
                    continue
                h = round(im.height * largeur / im.width)
                petit = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB').resize((largeur, h), Image.LANCZOS)
            buf = io.BytesIO()
            ext = n.lower().rsplit('.', 1)[1]
            if ext == 'webp':
                petit.save(buf, 'WEBP', quality=Q, method=6)
            elif ext == 'png':
                petit.save(buf, 'PNG', optimize=True)
            else:
                petit.convert('RGB').save(buf, 'JPEG', quality=84, optimize=True, progressive=True)
            b = buf.getvalue()
            if len(b) >= os.path.getsize(p):  # jamais plus lourd que l'original
                continue
            with open(p, 'wb') as f:
                f.write(b)
            rel = os.path.relpath(p, www).replace(os.sep, '/')
            out[rel] = {'sha256': hashlib.sha256(b).hexdigest(), 'taille': len(b), 'largeur': largeur}
json.dump(out, sys.stdout, sort_keys=True)
