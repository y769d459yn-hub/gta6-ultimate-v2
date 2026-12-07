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
UP = {x['id']: x for x in json.load(open(sys.argv[1])) if x.get('kind') == 'card'}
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
    ("Right Wing: America's Hero", 31): ('card-right-wing-016', 'a-confirmer', "GTA Wiki : « Flamer & Right Wing » ; GTABase : « Burning Desire ». Rapprochement par élimination (seules cartes restantes, mêmes couleurs) : à confirmer."),
    ("Right Wing: America's Hero", 32): ('card-right-wing-021', 'a-confirmer', "Idem n° 31 (variante blanche)."),
    ("Right Wing: America's Hero", 33): ('card-right-wing-022', 'a-confirmer', "Idem n° 31 (variante bleue)."),
    ("Right Wing: America's Hero", 34): ('card-right-wing-020', 'a-confirmer', "GTA Wiki : « Great Uncle Sam & President Blunt » ; GTABase : « Red White & Boom ». Rapprochement par élimination : à confirmer."),
    ("Right Wing: America's Hero", 35): ('card-right-wing-005', 'a-confirmer', "Idem n° 34 (variante blanche)."),
}
# Signalements vérifiés par au moins deux sources indépendantes en plus de GTABase / Open GTA 6 Map
PREUVES = {
    'card-ed-comics-006': "Signalement d'un lecteur (Dr Placebo bleu clair, laverie La Perle Coin Laundry) + guide communautaire + photo Open GTA 6 Map.",
    'card-ed-comics-018': "Signalement d'un lecteur (Dr Placebo rose, réserve de la station RON de Bayside) + guide communautaire + Open GTA 6 Map.",
    'card-ed-comics-019': "Signalement d'un lecteur (Dr Placebo orange, garage abandonné sur une colline de l'ouest de Vice-Dale, près de Three Toe Lake) + guide communautaire + Open GTA 6 Map.",
}

# Lieu précis des cartes confirmées par un signalement + sources concordantes (remplace la description générique)
PRECIS = {
    'card-ed-comics-006': ('La Perle', "Dans la laverie La Perle Coin Laundry, à côté du Pay 'n' Spray : sur l'étagère, par l'entrée de derrière."),
    'card-ed-comics-018': ('Bayside', "Dans la réserve de la station-service RON de Bayside, sur l'étagère du bureau."),
    'card-ed-comics-019': ('Vice-Dale County', "Dans un garage abandonné sur une colline, à l'ouest du comté de Vice-Dale, près de Three Toe Lake : sur une étagère."),
}

def n(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '', t)
def coupe(x):
    m = re.match(r'(.*?)\s*\(([^)]+)\)\s*$', x)
    return (m.group(1).strip(), m.group(2).strip()) if m else (x.strip(), 'Standard')
def slug(t): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower())).strip('-')
def pos(u): return round(32 * u['x'] - 16385), round(16385 - 32 * u['y'])

def desc(oid):
    """Description française : traduction propre aux cartes, sinon celle déjà publiée, sinon le traducteur de la carte."""
    if oid in FR: return FR[oid], 'fr'
    if oid in ANC and ANC[oid].get('d') and not ANC[oid].get('en'): return ANC[oid]['d'], 'fr'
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
        if oid in PRECIS: u = {**u, 'area': PRECIS[oid][0]}; d = PRECIS[oid][1]
        if etat == 'a-traduire': suivi['a_traduire'][oid] = u.get('description')
        if v not in COULEURS: raise SystemExit(f'variante inconnue : {v}')
        coul, hexa = COULEURS[v]
        cartes.append({'id': 'o-' + oid, 'col': slug(nom_col), 'num': num, 'nom': b, 'var': coul, 'hex': hexa, 'x': x, 'y': y,
                       **({'zone': u['area']} if u.get('area') else ({'zone': ANC[oid]['a']} if oid in ANC and ANC[oid].get('a') else {})),
                       **({'d': d} if d else {}), **({'ph': 1} if u.get('screenshot') else {}), **({'conf': conf} if conf != 'ok' else {}),
                       **({'nouveau': 1} if oid not in ANC else {})})
        suivi['cartes'][f'{nom_col} n° {num}'] = {
            'nom_gta_wiki': c['nom'], 'nom_gtabase': next((t.split(' · ')[0] for _, t, i in G[feat] if i == oid), ''), 'repere': oid,
            'valeur_gta_wiki': c.get('valeur') or None, 'photo_joueur': bool(u.get('screenshot')), 'confiance': conf,
            'sources': ['GTA Wiki (liste)', 'GTABase (attribution)', 'Open GTA 6 Map (position)'] + (['signalement lecteur', 'guide communautaire'] if oid in PREUVES else []),
            **({'note': note} if note else {}), **({'preuve': PREUVES[oid]} if oid in PREUVES else {}),
            'description_originale': u.get('description') or '', 'deja_sur_le_site': oid in ANC,
        }

# Autres repères de cartes : doublons possibles, deuxièmes emplacements, boîtes jaunes au contenu aléatoire, cartes hors liste.
# Ceux déjà publiés restent sur le site (progression conservée) ; les nouveaux sont seulement notés dans le suivi.
reperes = []
for oid, u in UP.items():
    if oid in pris: continue
    suivi['reperes'][oid] = {'nom': u['name'], 'type': u.get('type'), 'description': u.get('description') or '', 'photo': bool(u.get('screenshot')), 'publie': oid in ANC}
    if oid not in ANC: continue
    a = ANC[oid]; x, y = pos(u)
    reperes.append({'id': 'o-' + oid, 'n': a['n'], 'x': x, 'y': y, **({'zone': a['a']} if a.get('a') else {}), **({'d': a['d']} if a.get('d') and not a.get('en') else {}), **({'ph': 1} if u.get('screenshot') else {})})
for oid in ANC:
    if oid not in UP: raise SystemExit(f'ancien repère disparu en amont : {oid}')

cols = [{'id': slug(c), 'nom': c, 'n': sum(1 for k in cartes if k['col'] == slug(c))} for c, _ in COLS]
out = {
    'info': "Cartes à collectionner : liste GTA Wiki (18 collections, 480 cartes), repère attribué par GTABase, positions et photos Open GTA 6 Map (CC BY 4.0). Généré par tools/cartes.py.",
    'date': '2026-12-07', 'revision_ogm': os.environ.get('OGM_REV', ''),
    'collections': cols, 'cartes': cartes, 'reperes': sorted(reperes, key=lambda r: r['id']),
}
json.dump(out, open(os.path.join(ROOT, 'data/cartes.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
suivi['resume'] = {
    'collections': len(cols), 'cartes': len(cartes), 'avec_photo': sum(1 for k in cartes if k.get('ph')), 'avec_description': sum(1 for k in cartes if k.get('d')),
    'a_confirmer': sum(1 for k in cartes if k.get('conf')), 'nouvelles_sur_le_site': sum(1 for k in cartes if k.get('nouveau')),
    'anciens_reperes': len(ANC), 'anciens_reperes_attribues': sum(1 for k in cartes if not k.get('nouveau')), 'anciens_reperes_non_attribues': len(reperes),
    'reperes_amont': len(UP), 'reperes_amont_non_attribues': len(UP) - len(pris), 'par_variante': Counter(k['var'] for k in cartes),
}
json.dump(suivi, open(os.path.join(ROOT, 'rapports/cartes/suivi.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(suivi['resume'], ensure_ascii=False, indent=1))
