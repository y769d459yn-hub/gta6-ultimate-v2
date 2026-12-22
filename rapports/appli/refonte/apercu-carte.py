# Aperçu réel de la carte pour la carte d'accueil de l'appli : tuiles de la carte (GTADB, CC BY 4.0, recolorées)
# et positions réelles des repères de data/carte-accueil.json. Usage : python3 rapports/appli/refonte/apercu-carte.py
import json, os
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)) + '/../../..'
T = json.load(open(R + '/docs/data/carte.json'))['tuiles']; Z, L = T['zero'], 4
ppu = 1024 * 2 ** L / T['monde']
cx, cy, W, H = -2600, 900, 5400, 2250          # centre monde (Vice City à droite, texte à gauche), en px au niveau 4
x0, y0 = (cx + Z) * ppu - W / 2, (Z - cy) * ppu - H / 2
im = Image.new('RGB', (W, H), T['fond'])
for tx in range(int(x0 // 1024), int((x0 + W) // 1024) + 1):
    for ty in range(int(y0 // 1024), int((y0 + H) // 1024) + 1):
        f = f'{R}/docs/tiles/{L}/{tx}_{ty}.webp'
        if os.path.exists(f): im.paste(Image.open(f).convert('RGB'), (int(tx * 1024 - x0), int(ty * 1024 - y0)))
d = ImageDraw.Draw(im, 'RGBA')
F = json.load(open(R + '/docs/data/carte-accueil.json'))['features']
n, P = 0, []
for f in F:
    if f['properties'].get('sous') == 'region': continue
    x, y = f['geometry']['coordinates']; px, py = (x + Z) * ppu - x0, (Z - y) * ppu - y0
    if 80 < px < W - 80 and 80 < py < H - 80 and n < 14 and all((px - a) ** 2 + (py - b) ** 2 > 260 ** 2 for a, b in P):
        P.append((px, py))
        d.ellipse((px - 44, py - 44, px + 44, py + 44), fill=(7, 9, 13, 210), outline=(18, 235, 208, 255), width=14); d.ellipse((px - 17, py - 17, px + 17, py + 17), fill=(18, 235, 208, 255)); n += 1
im = im.resize((1080, 450), Image.LANCZOS)
im.save(R + '/app/ui/illu/carte-reelle.webp', quality=82, method=6)
print('repères dessinés :', n)
