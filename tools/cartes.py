"""Cartes à collectionner : génère data/cartes.json et rapports/cartes/suivi.json.

Usage : python3 tools/cartes.py <locations.json d'Open GTA 6 Map>

Sources croisées :
- liste officielle des 18 collections et 480 cartes (numéro, nom, variante) : GTA Wiki, rapports/cartes/liste-gta-wiki.json ;
- attribution d'un repère Open GTA 6 Map (CC BY 4.0) à chaque carte : GTABase, rapports/cartes/gtabase-attribution.json ;
- positions et photos des joueurs : Open GTA 6 Map (même base que GTABase : une seule source pour la position) ;
- correspondance carte ↔ repère (rapports/cartes/correspondance.json, comparaison des noms GTA Wiki / GTABase, 474 cartes)
  et corrections manuelles justifiées : CORRECTIONS ci-dessous (6 cartes).

Identifiants : chaque carte garde l'identifiant de son repère sur la carte (« o-<id Open GTA 6 Map> »). Les cases déjà
cochées sur le site, la carte et le compte restent donc valables. Un ancien repère sans couleur n'est jamais réparti sur
plusieurs variantes : il compte pour la seule carte qui lui est attribuée, ou reste dans « Autres repères signalés ».
"""
import json, os, re, sys, unicodedata
from collections import Counter

ICI = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(ICI)
sys.path.insert(0, ICI)
from traduction_carte import traduire_desc  # noqa: E402

W = json.load(open(os.path.join(ROOT, 'rapports/cartes/liste-gta-wiki.json')))
G = json.load(open(os.path.join(ROOT, 'rapports/cartes/gtabase-attribution.json')))
CORR = json.load(open(os.path.join(ROOT, 'rapports/cartes/correspondance.json')))
FR = json.load(open(os.path.join(ICI, 'traductions/cartes-descriptions.json')))
# Descriptions GTABase traduites (cartes sans autre description) et classement visuel des captures GTABase :
# L = lieu visible (preuve d'emplacement), C = carte seule (pas une preuve). Lien externe seulement, image jamais hébergée.
GBD = {k: v for k, v in json.load(open(os.path.join(ICI, 'traductions/cartes-descriptions-gtabase.json'))).items() if not k.startswith('_')}
GBZ = {k: v for k, v in json.load(open(os.path.join(ROOT, 'rapports/cartes/gtabase-secteurs.json'))).items() if not k.startswith('_')}
GBP = {k: v for k, v in json.load(open(os.path.join(ICI, 'traductions/cartes-photos-gtabase.json'))).items() if not k.startswith('_')}
UP = {x['id']: x for x in json.load(open(sys.argv[1])) if x.get('kind') == 'card'}
DEJA_CARTE = {x['id'] for x in json.load(open(os.path.join(ROOT, 'data/carte-ogm.json')))['lieux'] if x.get('s') != 'Carte à collectionner'}
ANC = {x['id']: x for x in json.load(open(os.path.join(ROOT, 'data/carte-ogm.json')))['lieux'] if x.get('s') == 'Carte à collectionner'}

COLS = [  # ordre de la liste GTA Wiki ; repère GTABase ; slug interne
    ('Vice City Flamingos', 'card-vice-city-flamingos'), ('Vice City Narcos', 'card-vice-city-narcos'),
    ('Vice City Manatees', 'card-vice-city-manatees'), ('Vice City Club De Fútbol', 'card-vice-city-club-de-futbol'),
    ('Liberty City Swingers', 'card-liberty-city-swingers'), ('Liberty City Penetrators', 'card-liberty-city-penetrators'),
    ('Liberty City Wrath', 'card-liberty-city-wrath'), ('Los Santos Corkers', 'card-los-santos-corkers'),
    ('Los Santos Panic', 'card-los-santos-panic'), ('Los Santos Pounders', 'card-los-santos-pounders'),
    ('Backyard Wrestling', 'card-backyard-wrestling'), ("America's Next Top Hooker", 'card-americas-next-top-hooker'),
    ('Delights Dancers', 'card-delights'), ('Jack of Hearts Dancers', 'card-jack-of-hearts'), ('Nine1Nine Dancers', 'card-nine1nine'),
    ('The Legends of Ratface', 'card-legends-of-ratface'), ("Right Wing: America's Hero", 'card-right-wing'), ('Ed Comics Universe', 'card-ed-comics'),
]
COULEURS = {  # variante (GTA Wiki) → nom français, pastille
    'Standard': ('Standard', '#9aa3b2'), 'Bronze': ('Bronze', '#b0743a'), 'Silver': ('Argent', '#c9ced6'), 'Gold': ('Or', '#e2b63b'),
    'Purple': ('Violet', '#9b59d0'), 'Pink': ('Rose', '#f06fb4'), 'Deep Red': ('Rouge foncé', '#9e1b2c'), 'Blue': ('Bleu', '#2f6fe0'),
    'Light Blue': ('Bleu clair', '#7cc6f2'), 'Orange': ('Orange', '#f08a24'), 'Navy Blue': ('Bleu marine', '#22356e'), 'Maroon': ('Bordeaux', '#6e1f33'),
    'Red': ('Rouge', '#e0393e'), 'White': ('Blanc', '#f4f4f4'), 'Dusty Pink': ('Vieux rose', '#d49aa6'), 'Teal': ('Bleu canard', '#1f9c97'),
    'Yellow': ('Jaune', '#f2d43a'), 'Green': ('Vert', '#3fae55'), 'Bright Orange': ('Orange vif', '#ff6a00'),
}
# Corrections manuelles (les 6 cartes que la comparaison automatique GTA Wiki / GTABase ne relie pas)
CORRECTIONS = {
    ('Vice City Manatees', 24): ('card-vice-city-manatees-019', 'ok', "GTA Wiki écrit « Maleek River », GTABase « Maleek Rivers » : même carte (faute de frappe)."),
    ("Right Wing: America's Hero", 31): ('card-right-wing-016', 'ok', "GTA Wiki nomme la carte d'après ses personnages (« Flamer & Right Wing ») ; le titre imprimé sur la carte, visible sur l'image de GTA Wiki, est « Burning Desire », le nom utilisé par GTABase. Même carte."),
    ("Right Wing: America's Hero", 32): ('card-right-wing-021', 'ok', "Idem n° 31 (variante blanche)."),
    ("Right Wing: America's Hero", 33): ('card-right-wing-022', 'ok', "Idem n° 31 (variante bleue)."),
    ("Right Wing: America's Hero", 34): ('card-right-wing-020', 'ok', "GTA Wiki : « Great Uncle Sam & President Blunt » (personnages) ; titre imprimé sur la carte : « Red White & Boom », nom utilisé par GTABase. Même carte."),
    ("Right Wing: America's Hero", 35): ('card-right-wing-005', 'ok', "Idem n° 34 (variante blanche)."),
}
TITRES = {("Right Wing: America's Hero", n): ('Burning Desire' if n <= 33 else 'Red White & Boom') for n in range(31, 37)}  # titre imprimé (image GTA Wiki)
# Signalements vérifiés par au moins deux sources indépendantes en plus de GTABase / Open GTA 6 Map
PREUVES = {
    'card-ed-comics-006': "Signalement d'un lecteur (Dr Placebo bleu clair, laverie La Perle Coin Laundry) + guide communautaire + photo Open GTA 6 Map.",
    'card-ed-comics-018': "Signalement d'un lecteur (Dr Placebo rose, réserve de la station RON de Bayside) + guide communautaire + Open GTA 6 Map.",
    'card-ed-comics-019': "Signalement d'un lecteur (Dr Placebo orange, garage abandonné sur une colline de l'ouest de Vice-Dale, près de Three Toe Lake) + guide communautaire + Open GTA 6 Map.",
}

RECOUP = {k: v for k, v in json.load(open(os.path.join(ICI, 'traductions/cartes-recoupees.json'))).items() if not k.startswith('_')}

def n(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '', t)
def coupe(x):
    m = re.match(r'(.*?)\s*\(([^)]+)\)\s*$', x)
    return (m.group(1).strip(), m.group(2).strip()) if m else (x.strip(), 'Standard')
def slug(t): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower())).strip('-')
def pos(u): return round(32 * u['x'] - 16385), round(16385 - 32 * u['y'])

def deplace(oid):
    """Repère déplacé en amont (plus de 200 unités) : l'ancienne description et l'ancien secteur ne valent plus."""
    a, u = ANC.get(oid), UP.get(oid)
    return bool(a and u and ((a['x'] - pos(u)[0]) ** 2 + (a['y'] - pos(u)[1]) ** 2) ** .5 > 200)
def desc(oid):
    """Description française : traduction propre aux cartes, sinon celle déjà publiée, sinon le traducteur de la carte."""
    if oid in FR: return FR[oid], 'fr'
    if oid in ANC and ANC[oid].get('d') and not ANC[oid].get('en') and not deplace(oid): return ANC[oid]['d'], 'fr'
    d = (UP.get(oid) or {}).get('description') or ''
    if not d: return '', 'aucune'
    t = traduire_desc(d)
    return (t, 'fr') if t else ('', 'a-traduire')

cartes, suivi, pris = [], {'cartes': {}, 'reperes': {}, 'a_traduire': {}}, set()
for nom_col, feat in COLS:
    liste = next(s['cartes'] for s in W if s['set'] == nom_col)
    for c in liste:
        num = int(c['num']); b, v = coupe(c['nom'])
        conf, note = 'ok', ''
        oid = (CORR.get(f'{nom_col}|{num}') or {}).get('ogm')
        if (nom_col, num) in CORRECTIONS: oid, conf, note = CORRECTIONS[(nom_col, num)]
        if not oid or oid not in UP: raise SystemExit(f'carte sans repère : {nom_col} n° {num} {c["nom"]}')
        if oid in pris: raise SystemExit(f'repère attribué deux fois : {oid}')
        pris.add(oid)
        u = UP[oid]; x, y = pos(u); d, etat = desc(oid)
        if oid in RECOUP: u = {**u, 'area': RECOUP[oid]['zone']}; d = RECOUP[oid]['d']
        ds = ''
        if not d and oid in GBD: d, ds = GBD[oid], 'gtabase'
        gb = not u.get('screenshot') and GBP.get(oid) == 'L'
        fi = 'recoupe' if oid in RECOUP else 'photo' if u.get('screenshot') or gb else 'approx'
        titre = TITRES.get((nom_col, num))
        if etat == 'a-traduire': suivi['a_traduire'][oid] = u.get('description')
        if v not in COULEURS: raise SystemExit(f'variante inconnue : {v}')
        coul, hexa = COULEURS[v]
        cartes.append({'id': 'o-' + oid, 'col': slug(nom_col), 'num': num, 'nom': titre or b, **({'alias': b} if titre else {}), 'var': coul, 'fi': fi, 'hex': hexa, 'x': x, 'y': y,
                       **({'zone': u['area']} if u.get('area') else ({'zone': ANC[oid]['a']} if oid in ANC and ANC[oid].get('a') and not deplace(oid) else ({'zone': GBZ[oid]} if oid in GBZ and not deplace(oid) else {}))),
                       **({'d': d} if d else {}), **({'ph': 1} if u.get('screenshot') else {}), **({'gb': feat} if gb else {}), **({'ds': ds} if ds else {}), **({'conf': conf} if conf != 'ok' else {}),
                       **({'nouveau': 1} if oid not in ANC else {})})
        suivi['cartes'][f'{nom_col} n° {num}'] = {
            'nom_gta_wiki': c['nom'], 'nom_gtabase': next((t.split(' · ')[0] for _, t, i in G[feat] if i == oid), ''), 'repere': oid,
            'valeur_gta_wiki': c.get('valeur') or None, 'photo_joueur': bool(u.get('screenshot')), 'photo_gtabase': {'L': 'lieu visible', 'C': 'carte seule (pas une preuve)'}.get(GBP.get(oid), 'non examinée (photo Open GTA 6 Map)' if u.get('screenshot') else 'aucune'), **({'description_source': 'GTABase (traduite)'} if ds else {}), 'confiance': conf,
            'sources': ['GTA Wiki (liste)', 'GTABase (attribution)', 'Open GTA 6 Map (position)'] + (['signalement lecteur', 'guide communautaire'] if oid in PREUVES else []) + (['Beebom (guide de la collection, 02/12/2026)'] if RECOUP.get(oid, {}).get('src') == 'beebom' else []), 'fiabilite': fi,
            **({'ecart_entre_sources': RECOUP[oid]['ecart']} if RECOUP.get(oid, {}).get('ecart') else {}),
            **({'note': note} if note else {}), **({'preuve': PREUVES[oid]} if oid in PREUVES else {}),
            'description_originale': u.get('description') or '', 'deja_sur_le_site': oid in ANC,
        }

# Autres repères de cartes (non attribués par GTABase) : classés d'après leur nom et leur distance à la carte attribuée.
#  doublon     : même carte, à moins de 60 unités du repère de la carte ;
#  alternatif  : même carte identifiée sans ambiguïté (nom et variante, ou carte qui n'existe qu'en une variante), ailleurs ;
#               GTA Wiki indique que certaines cartes se trouvent à plusieurs endroits ;
#  ambigu      : personne identifiée mais variante inconnue (plusieurs couleurs possibles) ;
#  boite       : boîte jaune (cadenas, caisse à outils, cabine) dont le contenu peut être aléatoire ;
#  inconnu     : carte hors liste, nom générique.
# Les anciens repères restent tous publiés (progression conservée) ; les nouveaux aussi, sauf les doublons.
PAR_NOM = {}
for k in cartes: PAR_NOM.setdefault(n(k.get('alias') or k['nom']), []).append(k); PAR_NOM.setdefault(n(k['nom']), [])
for k in cartes:
    if k.get('alias'): PAR_NOM[n(k['nom'])].append(k)
VAR_EN = {n(en): fr for en, (fr, _) in COULEURS.items()}
COL_PAR_TYPE = {n(c): slug(c) for c, _ in COLS}
def identifie(u):
    nom = u['name']; t = nom.split(' · ')[0]
    col = None
    m = re.match(r"(.+?) card: (.+)$", t)
    if m: col = COL_PAR_TYPE.get(n(m.group(1))) or COL_PAR_TYPE.get(n(m.group(1) + ' dancers')); t = m.group(2)
    base, var = coupe(t); var_fr = VAR_EN.get(n(var)) if re.search(r'\(', t) else None
    cands = [k for k in PAR_NOM.get(n(base), []) if not col or k['col'] == col] or PAR_NOM.get(n(base), [])
    if not cands: return 'inconnu', []
    if var_fr: cands = [k for k in cands if k['var'] == var_fr] or cands
    return ('identifie' if len(cands) == 1 else 'ambigu'), cands
reperes = []
for oid, u in UP.items():
    if oid in pris: continue
    x, y = pos(u); etat, cands = identifie(u)
    if etat == 'identifie':
        k = cands[0]; dist = round(((k['x'] - x) ** 2 + (k['y'] - y) ** 2) ** .5)
        classe = 'doublon' if dist < 60 else 'alternatif'
    else: classe, dist = etat, None
    # boîte jaune (cadenas, caisse à outils, cabine) : le contenu peut être aléatoire, ce n'est pas un emplacement fixe de la carte
    if classe in ('alternatif', 'doublon') and (u.get('type') == 'Yellow Loot Box' or re.search(r'yellow|lock ?box|toolbox|phone ?box|loot|\bcase\b|\bbox\b|container', u.get('description') or '', re.I)): classe = 'boite'
    if u.get('type') == 'Yellow Loot Box': classe = 'boite'
    suivi['reperes'][oid] = {'nom': u['name'], 'type': u.get('type'), 'description': u.get('description') or '', 'photo': bool(u.get('screenshot')), 'publie': oid in ANC or classe != 'doublon',
                             'classe': classe, 'carte': [c['id'] for c in cands][:6], **({'distance': dist} if dist is not None else {})}
    # depuis le 08/12 (nouvelle méthode du propriétaire) : tous les nouveaux repères sont publiés, sauf les doublons (moins de 60 unités de la carte)
    if oid not in ANC and (classe == 'doublon' or oid in DEJA_CARTE): continue  # déjà sur la carte sous un autre type (ex. caisse jaune)
    a = ANC.get(oid, {})
    d = a.get('d') if a.get('d') and not a.get('en') else (FR.get(oid) or traduire_desc(u.get('description') or '') or '')
    if oid not in ANC and u.get('description') and not d: suivi['a_traduire'][oid] = u['description']
    reperes.append({'id': 'o-' + oid, 'n': a.get('n') or u['name'], 'x': x, 'y': y, 'classe': classe, **({'carte': cands[0]['id']} if classe in ('doublon', 'alternatif') else {}),
                    **({'cands': [c['id'] for c in cands][:6]} if classe == 'ambigu' else {}),
                    **({'zone': a['a']} if a.get('a') else ({'zone': u['area']} if u.get('area') else {})), **({'d': d} if d else {}), **({'ph': 1} if u.get('screenshot') else {}), **({'nouveau': 1} if oid not in ANC else {})})
# ancien repère retiré en amont : jamais supprimé (il porte la progression des joueurs) ; il reste publié tel quel, signalé dans le suivi
PREC = {r['id']: r for r in json.load(open(os.path.join(ROOT, 'data/cartes.json')))['reperes']}
for oid in ANC:
    if oid in UP: continue
    if oid in pris: raise SystemExit(f'carte attribuée à un repère disparu en amont : {oid}')
    r = PREC.get('o-' + oid)
    if not r: raise SystemExit(f'ancien repère disparu en amont : {oid}')
    reperes.append({**r, 'retire_amont': 1})
    suivi['reperes'][oid] = {'nom': ANC[oid].get('n', ''), 'classe': r['classe'], 'publie': True, 'retire_amont': True}

cols = [{'id': slug(c), 'nom': c, 'n': sum(1 for k in cartes if k['col'] == slug(c))} for c, _ in COLS]
out = {
    'info': "Cartes à collectionner : liste GTA Wiki (18 collections, 480 cartes), repère attribué par GTABase, positions et photos Open GTA 6 Map (CC BY 4.0). Généré par tools/cartes.py.",
    'date': '2026-12-07', 'revision_ogm': os.environ.get('OGM_REV', ''),
    'collections': cols, 'cartes': cartes, 'reperes': sorted(reperes, key=lambda r: r['id']),
}
json.dump(out, open(os.path.join(ROOT, 'data/cartes.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
suivi['resume'] = {
    'collections': len(cols), 'cartes': len(cartes), 'avec_photo': sum(1 for k in cartes if k.get('ph')), 'avec_photo_gtabase_lieu': sum(1 for k in cartes if k.get('gb')), 'descriptions_gtabase': sum(1 for k in cartes if k.get('ds')), 'avec_description': sum(1 for k in cartes if k.get('d')),
    'a_confirmer': sum(1 for k in cartes if k.get('conf')), 'recoupees': sum(1 for k in cartes if k['fi'] == 'recoupe'), 'fiabilite': Counter(k['fi'] for k in cartes), 'reperes_publies_par_classe': Counter(r['classe'] for r in reperes), 'reperes_amont_par_classe': Counter(v['classe'] for v in suivi['reperes'].values()), 'nouvelles_sur_le_site': sum(1 for k in cartes if k.get('nouveau')),
    'anciens_reperes': len(ANC), 'anciens_reperes_attribues': sum(1 for k in cartes if not k.get('nouveau')), 'anciens_reperes_non_attribues': sum(1 for r in reperes if not r.get('nouveau')), 'nouveaux_reperes_publies': sum(1 for r in reperes if r.get('nouveau')),
    'reperes_amont': len(UP), 'reperes_amont_non_attribues': len(UP) - len(pris), 'par_variante': Counter(k['var'] for k in cartes),
}
json.dump(suivi, open(os.path.join(ROOT, 'rapports/cartes/suivi.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(suivi['resume'], ensure_ascii=False, indent=1))
