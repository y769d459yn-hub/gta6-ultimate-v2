import json, re, sys
# Usage : python3 tools/dossier_commandes.py <dossier contenant lots/lot6.json> <racine du dépôt>
S = sys.argv[1]; REPO = sys.argv[2]
d = json.load(open(f'{S}/lots/lot6.json'))
ps, xb = d['commandes']['ps5'], d['commandes']['xbox']
assert len(ps) == len(xb) and all(a['action_fr'] == b['action_fr'] for a, b in zip(ps, xb))
def url(s): m = re.search(r'https?://\S+', s or ''); return m.group(0) if m else None
def titre(s): return re.sub(r'\s*https?://\S+', '', s or '').strip(' –-')
sources = {}
def src(s):
    u = url(s)
    if u and u not in sources: sources[u] = titre(s)
def fin(t): t = t.strip(); return t if t.endswith(('.', '!', '?', '»')) else t + '.'
def doute(x): return ' Information à confirmer.' if x.get('fiabilite') == 'basse' else ''
ordre, par = [], {}
for a, b in zip(ps, xb):
    if a['contexte'] == 'Codes de triche': continue
    c = {'Aéronef armé': 'Avion et hélicoptère', 'Aéronef': 'Avion et hélicoptère', 'Avion': 'Avion et hélicoptère', 'Hélicoptère': 'Avion et hélicoptère', 'Vélo': 'Vélo, moto et bateau', 'Moto': 'Vélo, moto et bateau', 'Bateau': 'Vélo, moto et bateau', 'Focus': 'Combat et Focus', 'Combat': 'Combat et Focus', "Roue d'armes": 'Combat et Focus'}.get(a['contexte'], a['contexte'])
    if c not in par: par[c] = []; ordre.append(c)
    src(a['source'])
    it = {'t': a['action_fr'], 'code': f"PS5 : {a['touche']} · Xbox : {b['touche']}"}
    if a.get('note'): it['d'] = fin(a['note'])
    par[c].append(it)
ICON = {'À pied': 'user', 'Combat et Focus': 'target', 'Téléphone': 'phone', 'Menus': 'menu', 'Véhicule': 'car', 'Vélo, moto et bateau': 'moto', 'Nage': 'dive', 'Avion et hélicoptère': 'plane'}
sections = [{'titre': f'Commandes : {c.lower() if c != "À pied" else "à pied"}', 'icon': ICON.get(c, 'gamepad'), 'items': par[c]} for c in ordre]
r = []
for x in d['raccourcis']:
    src(x['source']); r.append({'t': x['action_fr'], 'code': f"PS5 : {x['ps5']}" + (f" · Xbox : {x['xbox']}" if x.get('xbox') else ' (PS5 uniquement)'), 'd': x['geste'] + '.' + doute(x)})
sections.append({'titre': 'Raccourcis et pressions longues', 'icon': 'bolt', 'items': r})
it = []
for x in d['interactions']:
    src(x['source']); it.append({'t': x['nom_fr'], 'd': fin(x['comment']) + doute(x)})
sections.append({'titre': 'Interactions méconnues', 'icon': 'sparkle', 'items': it})
fc = []
for x in d['fonctions_cachees']:
    src(x['source']); fc.append({'t': x['nom_fr'], 'd': fin(x['detail']) + (' ' + fin(x['note']) if x.get('note') else '') + doute(x)})
sections.append({'titre': 'Fonctions cachées et réglages utiles', 'icon': 'sliders', 'items': fc})
pl = []
for x in d['plateformes']:
    src(x['source']); pl.append({'t': x['console'], 'd': ' '.join(fin(v) for v in (x['resolution'], x['fps'], x['particularites']) if v)})
sections.append({'titre': 'PS5, PS5 Pro, Xbox Series X et S : les différences', 'icon': 'console', 'items': pl})
D = {'slug': 'commandes', 'icon': 'gamepad', 'couleur': '#2de2e6', 'court': 'Commandes PS5 et Xbox',
     'titre': 'Toutes les commandes de GTA 6 sur PS5 et Xbox',
     'seo': 'Commandes GTA 6 PS5 et Xbox : touches, raccourcis et fonctions cachées',
     'desc': 'Les commandes de GTA 6 sur PS5 et Xbox : à pied, en voiture, en combat, à la nage et en vol, plus les raccourcis cachés, les interactions et les différences entre consoles.',
     'reponse': "Le schéma « Par défaut » est le même sur PS5 et Xbox : Croix = A, Rond = B, Carré = X, Triangle = Y. Les nouveautés qui surprennent le plus : la course sur L3/LS, le frein à main sur Croix/A, le Focus avec les deux sticks enfoncés, et beaucoup d'actions en pression longue sur la croix directionnelle. Tu peux choisir un autre schéma (Classique, Gaucher) dans Réglages > Manette, mais pas réattribuer chaque touche.",
     'sections': sections,
     'liens': ['astuces/commandes-cachees/', 'codes/', 'dossiers/secrets/', 'carte/'],
     'faq': [["Peut-on changer les touches dans GTA 6 ?", "Pas une par une : il y a trois schémas (Par défaut, Classique, Gaucher) et quelques options Maintenir/Bascule (course, Focus, visée)."],
             ["Y a-t-il un mode 60 fps sur PS5 Pro ou Xbox Series X ?", "Non : le jeu tourne à 30 fps sur toutes les consoles, sans mode Performance. La PS5 Pro a la meilleure image selon Digital Foundry."],
             ["Comment courir dans GTA 6 ?", "Clique sur le stick gauche (L3/LS) pour courir, puis une deuxième fois pour sprinter. Le schéma Classique remet la course sur Croix/A."]],
     'sources': [[t, u] for u, t in sources.items()], 'maj': '2026-12-08'}
p = f'{REPO}/data/dossiers.json'; J = json.load(open(p))
J['dossiers'] = [x for x in J['dossiers'] if x['slug'] != 'commandes'] + [D]
json.dump(J, open(p, 'w'), ensure_ascii=False, indent=1)
print(len(sections), sum(len(s['items']) for s in sections), len(sources))
