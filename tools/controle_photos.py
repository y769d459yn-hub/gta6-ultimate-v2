#!/usr/bin/env python3
"""Contrôle permanent des photos de véhicules.

Calcule l'empreinte exacte (sha1) et perceptuelle (pHash DCT 64 bits + dHash 256 bits) de chaque photo
utilisée par une fiche (catalogue/, photos/) ou un repère de variante (variantes/), l'enregistre dans
data/photos-empreintes.json puis signale les doublons entre véhicules différents.
scripts/verifier.mjs (npm test, CI) relit ces empreintes : toute nouvelle photo ou photo modifiée
sans empreinte à jour, et tout doublon non autorisé, bloque la vérification.
Usage : python3 tools/controle_photos.py   (code de sortie 1 si un doublon non autorisé est trouvé)
"""
import hashlib, itertools, json, os, sys
from PIL import Image
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: os.path.join(ROOT, *p)
SEUIL_PH, SEUIL_DH, SEUIL_C = 6, 24, 0.8  # calibré le 17/12 : vrais doublons <= 0.1 ; livrées différentes d'un même modèle >= 1.3

def ph(im):
    a = np.asarray(im.convert('L').resize((32, 32), Image.LANCZOS), dtype=float)
    k = np.arange(32); C = np.cos(np.pi * (2 * k[None, :] + 1) * k[:, None] / 64)
    d = (C @ a @ C.T)[:8, :8].ravel(); m = np.median(d[1:])
    return format(int(''.join('1' if x > m else '0' for x in d), 2), '016x')

def dh(im):
    a = np.asarray(im.convert('L').resize((17, 16), Image.LANCZOS), dtype=int)
    return format(int(''.join('1' if x else '0' for x in (a[:, 1:] > a[:, :-1]).ravel()), 2), '064x')

def coul(im):
    # vignette 8x4 en couleur : distingue deux livrées d'un même modèle photographiées sous le même angle
    # calculée sur le cadre du véhicule (pixels qui s'écartent de la couleur des coins), pas sur le fond
    a = np.asarray(im.convert('RGB'), dtype=int)
    coin = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), axis=0)
    m = np.abs(a - coin).sum(axis=2) > 60
    ys, xs = np.nonzero(m)
    if len(xs) > 500: im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    return np.asarray(im.convert('RGB').resize((8, 4), Image.BOX), dtype=np.uint8).tobytes().hex()

def ecart_c(a, b):
    return float(np.abs(np.frombuffer(bytes.fromhex(a), np.uint8).astype(int) - np.frombuffer(bytes.fromhex(b), np.uint8)).mean())

def usages():
    """photo -> ensemble des identités de véhicule qui l'utilisent (+ fiches à visuel représentatif)."""
    cat = json.load(open(J('data', 'catalogue.json')))['vehicules']
    P = json.load(open(J('data', 'photos.json')))
    PV = json.load(open(J('data', 'photos-variantes.json'))) if os.path.exists(J('data', 'photos-variantes.json')) else {'reperes': {}}
    u, repr_ = {}, set()
    add = lambda f, s: os.path.exists(J('src', f)) and u.setdefault(f, set()).add(s)
    for v in cat:
        if v.get('img'): add('catalogue/' + v['img'], v['slug'])
        if v.get('visuel'): repr_.add(v['slug'])
    for s, p in P.items():
        if isinstance(p, dict) and p.get('fichier'): add('photos/' + p['fichier'], s)
    for x in set(PV['reperes'].values()):
        if '/' not in x: add(f'variantes/{x}.webp', 'variante:' + x)
    return u, repr_

def main():
    u, repr_ = usages()
    ok = json.load(open(J('data', 'photos-partages-valides.json')))
    valides = {frozenset(p['ids']) for p in ok['paires']}
    E = {}
    for f in sorted(u):
        b = open(J('src', f), 'rb').read(); im = Image.open(J('src', f))
        E[f] = {'sha1': hashlib.sha1(b).hexdigest(), 'ph': ph(im), 'dh': dh(im), 'c': coul(im), 'ids': sorted(u[f])}
    json.dump({'_note': 'Généré par tools/controle_photos.py ; relu par scripts/verifier.mjs.', 'seuils': {'ph': SEUIL_PH, 'dh': SEUIL_DH, 'c': SEUIL_C}, 'photos': E},
              open(J('data', 'photos-empreintes.json'), 'w'), ensure_ascii=False, indent=0)
    bits = lambda a, b: bin(int(a, 16) ^ int(b, 16)).count('1')
    pb = []
    for a, b in itertools.combinations(E, 2):
        A, B = E[a], E[b]
        if A['sha1'] != B['sha1'] and not (bits(A['ph'], B['ph']) <= SEUIL_PH and bits(A['dh'], B['dh']) <= SEUIL_DH and ecart_c(A['c'], B['c']) <= SEUIL_C): continue
        for x in A['ids']:
            for y in B['ids']:
                if x != y and x not in repr_ and y not in repr_ and frozenset((x, y)) not in valides:
                    pb.append((a, b, x, y))
    for f, e in E.items():  # même fichier pour deux véhicules différents
        for x, y in itertools.combinations(e['ids'], 2):
            if not ({x, y} & repr_) and frozenset((x, y)) not in valides and not (x.startswith('variante:') or y.startswith('variante:')):
                pb.append((f, f, x, y))
    print(f'{len(E)} photos · {len(pb)} doublon(s) non autorisé(s)')
    for p in pb: print('  DOUBLON :', *p)
    return 1 if pb else 0

if __name__ == '__main__':
    sys.exit(main())
