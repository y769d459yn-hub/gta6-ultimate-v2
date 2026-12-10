#!/usr/bin/env python3
"""Images GTA VI des véhicules depuis GTA Wiki (rendus studio « FrontQuarter »).

Entrée : data/images-gtawiki.json (slug -> fichier GTA Wiki, URL, dimensions) et un dossier
         contenant les originaux téléchargés (<slug>.<ext>), passé en argument.
Sortie : src/catalogue (1920 px max), src/catalogue-mini (960 px), src/catalogue-hd (3840 px max,
         seulement si l'original dépasse 2560 px) en WebP ; pour les fiches historiques
         (data/photos.json) : src/photos et src/photos-hd.
Met à jour data/catalogue.json, data/catalogue-photos-extra.json et data/photos.json.
Crédit identique aux autres images du site : « Rockstar Games, via GTA Wiki » + lien vers le fichier.
Usage : python3 tools/images_gtawiki.py <dossier_originaux>
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: os.path.join(ROOT, *p)
SRC = sys.argv[1]
sel = json.load(open(J('data/images-gtawiki.json')))['images']
cat = json.load(open(J('data/catalogue.json')))
extra = json.load(open(J('data/catalogue-photos-extra.json')))
photos = json.load(open(J('data/photos.json')))
parslug = {v['slug']: v for v in cat['vehicules']}

def webp(im, dest, maxw, q):
    im = im.copy()
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=q, method=6)
    return [im.width, im.height]

faits = []
for slug, x in sel.items():
    orig = next((os.path.join(SRC, f) for f in os.listdir(SRC) if f.rsplit('.', 1)[0] == slug), None)
    if not orig: print('original manquant :', slug); continue
    im = Image.open(orig).convert('RGB')
    credit = 'Rockstar Games, via GTA Wiki'
    page = 'https://gta.wiki/w/File:' + x['fichier']
    hd = im.width > 2560
    if slug in parslug:
        f = slug + '.webp'
        taille = webp(im, J('src/catalogue', f), 1920, 82)
        webp(im, J('src/catalogue-mini', f), 960, 80)
        v = parslug[slug]
        for k in ('nettete',): v.pop(k, None)
        v.update({'img': f, 'credit': credit, 'creditUrl': page, 'taille': taille, 'source': x['source']})
        if hd: webp(im, J('src/catalogue-hd', f), 3840, 80); v['hd'] = f
        else:
            v.pop('hd', None)
            if os.path.exists(J('src/catalogue-hd', f)): os.remove(J('src/catalogue-hd', f))
        extra[slug] = {'credit': credit, 'creditUrl': page, 'taille': taille}
    else:
        f = slug + '.webp'
        webp(im, J('src/photos', f), 1920, 82)
        p = {'fichier': f, 'note': '', 'credit': credit, 'url': page, 'source': x['source']}
        if hd: webp(im, J('src/photos-hd', f), 3840, 80); p['hd'] = f
        photos[slug] = p
    faits.append(slug)

json.dump(cat, open(J('data/catalogue.json'), 'w'), ensure_ascii=False, indent=2)
json.dump(extra, open(J('data/catalogue-photos-extra.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(photos, open(J('data/photos.json'), 'w'), ensure_ascii=False, indent=1)
print(len(faits), 'images traitées')
