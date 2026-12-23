#!/usr/bin/env python3
"""Méga-audit lot 12 : AUDIT-IMAGES.csv. Pour chaque image du site (docs/, hors tuiles et appli) : dimensions, poids, format ;
images > 400 Ko : ré-encodage WebP en mémoire (qualité 82, même définition, rien n'est écrit dans docs/) pour estimer le gain ;
mesure de netteté (variance du laplacien) pour repérer les images floues ; référencée ou non. Usage : python3 b10_images.py <racine> <sortie.csv> <resume.json>"""
import sys, os, io, csv, json, re
from PIL import Image, ImageFilter, ImageStat
R, OUT, RES = sys.argv[1:4]; D = os.path.join(R, 'docs')
txt = set(); rx = re.compile(r'[\w.@-]+\.(?:webp|jpe?g|png|avif|gif)', re.I)
for r, _, fs in os.walk(D):
    if '/tiles' in r or '/appli' in r: continue
    for f in fs:
        if f.endswith(('.html', '.js', '.json', '.css')): txt.update(x.split('/')[-1] for x in rx.findall(open(os.path.join(r, f), encoding='utf8', errors='ignore').read()))
rows = []; gain = 0; n400 = 0
for r, _, fs in os.walk(D):
    if '/tiles' in r or '/appli' in r: continue
    for f in fs:
        if not f.lower().endswith(('.webp', '.jpg', '.jpeg', '.png', '.avif', '.gif')): continue
        p = os.path.join(r, f); rel = os.path.relpath(p, D); kb = os.path.getsize(p) / 1024
        try: im = Image.open(p); w, h = im.size
        except Exception: rows.append({'image': rel, 'ko': round(kb), 'erreur': 'illisible'}); continue
        row = {'image': rel, 'ko': round(kb), 'largeur': w, 'hauteur': h, 'format': im.format, 'citee': int(f in txt)}
        g = im.convert('L'); g.thumbnail((400, 400)); row['nettete'] = round(ImageStat.Stat(g.filter(ImageFilter.FIND_EDGES)).var[0], 1)
        if kb > 400:
            n400 += 1; b = io.BytesIO(); im.convert('RGB').save(b, 'WEBP', quality=82, method=4); nk = len(b.getvalue()) / 1024
            row['ko_webp_q82'] = round(nk); row['gain_ko'] = round(max(0, kb - nk)); gain += max(0, kb - nk)
        row['remarques'] = ';'.join(x for x in ['lourde' if kb > 400 else '', 'petite' if w < 640 and ('catalogue' in rel or 'photos' in rel) else '', 'peu_nette' if row['nettete'] < 60 else '', 'non_citee' if not row['citee'] else ''] if x)
        rows.append(row)
keys = list(dict.fromkeys(k for r in rows for k in r))
with open(OUT, 'w', newline='') as fh: w = csv.DictWriter(fh, fieldnames=keys, delimiter=';'); w.writeheader(); w.writerows(rows)
res = {'images': len(rows), 'plus_de_400_ko': n400, 'gain_estime_mo': round(gain / 1024, 1), 'peu_nettes': sum('peu_nette' in r.get('remarques', '') for r in rows), 'non_citees': sum('non_citee' in r.get('remarques', '') for r in rows)}
json.dump(res, open(RES, 'w'), indent=1); print(res)
