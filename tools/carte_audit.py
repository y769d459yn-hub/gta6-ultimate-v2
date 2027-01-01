#!/usr/bin/env python3
"""Audit reproductible des fiches de la carte (refonte du 31/12) : médias et descriptions, repère par repère.

Usage :
  NODE_PATH=/opt/node-tools/node_modules node tools/carte-visibles.cjs app/www /tmp/visibles.json
  python3 tools/carte_audit.py app/www /tmp/visibles.json rapports/carte/refonte-31-12

Entrées : app/www/data/carte.json (données réellement embarquées), la liste des repères visibles avec « Tout afficher »
(options par défaut), docs/ (pour distinguer un fichier exclu du paquet d'un fichier absent).
Sorties : audit.csv (un repère par ligne) et totaux.json (totaux mesurés, par catégorie et par visibilité).
Aucune donnée personnelle : seules les données publiques de la carte sont lues.
"""
import csv, json, os, re, sys, unicodedata
from collections import Counter, defaultdict

try:
    from PIL import Image
except ImportError:  # décodage non vérifié sans Pillow
    Image = None

WWW, VIS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
DOCS = os.path.join(os.path.dirname(os.path.abspath(WWW.rstrip('/'))), '..', 'docs')
DOCS = os.path.normpath(DOCS) if os.path.isdir(DOCS) else 'docs'
os.makedirs(OUT, exist_ok=True)
D = json.load(open(os.path.join(WWW, 'data', 'carte.json'), encoding='utf8'))
V = json.load(open(VIS, encoding='utf8'))
visibles = set(V['visibles'])
cats = {c['id'] if isinstance(c, dict) and 'id' in c else k: c for k, c in (D['categories'].items() if isinstance(D['categories'], dict) else enumerate(D['categories']))}
regions = {f['properties']['id']: f['properties']['nom'] for f in D['features'] if f['properties'].get('label')}
P = [f['properties'] for f in D['features'] if not f['properties'].get('label')]

norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode().lower()).strip()
phrases = lambda d: [x.strip() for x in re.split(r'(?<=[.!?])\s+', str(d or '').strip()) if x.strip()]

# phrases génériques (même règle que carte.js → indice) : répétées dans au moins 10 repères et 10 % des repères du même sous-type
par_sous = defaultdict(list)
for p in P: par_sous[(p['cat'], p['sous'])].append(p)
generiques = {}
for k, L in par_sous.items():
    c = Counter(norm(x) for p in L for x in set(phrases(p.get('desc'))))
    generiques[k] = {x for x, n in c.items() if n >= 10 and n >= 0.1 * len(L)}
BRUIT = re.compile(r'^(contenu aleatoire|position (estimee|indicative)|repere par|emplacement releve|description gtabase)')
homonymes = Counter(norm(p['nom']) for p in P)

etat_cache = {}
def fichier(rel):
    """État d'un fichier média : local (valide / échec de décodage), exclu du paquet (présent sur le site seulement), absent."""
    if not rel: return ''
    if rel in etat_cache: return etat_cache[rel]
    f = os.path.join(WWW, rel)
    if os.path.isfile(f):
        e = 'local_valide'
        if Image is not None:
            try:
                with Image.open(f) as im: im.verify()
            except Exception: e = 'echec_decodage'
    elif os.path.isfile(os.path.join(DOCS, rel)): e = 'exclu_du_paquet'
    else: e = 'absent'
    etat_cache[rel] = e; return e

def nature(p):
    img, note = p.get('img'), (p.get('imgNote') or '')
    if img:
        if 'Illustration IA' in note: return 'illustration'
        if 'photo officielle du lieu' in note or img.startswith('photos-lieux/'): return 'photo_du_lieu'
        if note: return 'modele_representatif'  # modèle standard, exemple, version exacte en recherche
        return 'modele_exact'  # photo de l'objet (véhicule, arme…), pas de son lieu d'apparition
    if p.get('ph'): return 'capture_du_point_distante'  # capture communautaire du point exact, hors site (droits non obtenus)
    return 'aucune'

rows, tot = [], defaultdict(Counter)
for p in P:
    vis = p['id'] in visibles
    nat = nature(p)
    dispo = fichier(p.get('img')) if p.get('img') else ('distant' if nat == 'capture_du_point_distante' else 'aucun')
    th = fichier(p.get('th')) if p.get('th') else ''
    desc = str(p.get('desc') or '').strip()
    gen = generiques.get((p['cat'], p['sous']), set())
    utiles = [x for x in phrases(desc) if norm(x) != norm(p['nom']) and not BRUIT.match(norm(x))]
    propres = [x for x in utiles if norm(x) not in gen]
    if not desc: d_etat = 'absente'
    elif norm(desc) == norm(p['nom']): d_etat = 'identique_au_titre'
    elif not utiles or len(' '.join(utiles)) < 25: d_etat = 'vague'
    else: d_etat = 'utile'
    # avant la refonte : première phrase de la description (carte.js → court) ; après : indice (même règle que carte.js → indice)
    premier = phrases(desc)[0] if desc else ''
    indice_avant = 'non' if (not premier or norm(premier) in gen or BRUIT.match(norm(premier)) or norm(premier) == norm(p['nom'])) else 'oui'
    indice = (propres or utiles or [''])[0]
    indice_1er = 'oui' if indice and indice in propres else 'generique' if indice else 'non'
    genre = 'objet_unique' if homonymes[norm(p['nom'])] == 1 else 'emplacement_homonyme'
    zone = p.get('zone') or p.get('lieuNom') or regions.get(p.get('region'), '')
    causes = []
    if nat in ('aucune', 'capture_du_point_distante'): causes.append('sans_image_locale')
    elif nat == 'modele_representatif': causes.append('image_representative')
    if dispo in ('absent', 'echec_decodage', 'exclu_du_paquet'): causes.append('image_' + dispo)
    if d_etat != 'utile': causes.append('description_' + d_etat)
    elif indice_avant == 'non': causes.append('indice_absent_au_premier_toucher_avant_refonte')
    actions = []
    if 'sans_image_locale' in causes or any(c.startswith('image_') and c != 'image_representative' for c in causes): actions.append('pictogramme du sous-type (fiche sans photo)')
    if d_etat in ('absente', 'identique_au_titre', 'vague'): actions.append('indice court à rédiger avec source vérifiée, sinon zone seule')
    elif indice_avant == 'non': actions.append('corrigé par la règle d’indice (phrase propre au repère, déjà dans les données)')
    if nat == 'capture_du_point_distante': actions.append('capture exacte existante hors site : à demander après accord Take-Two')
    prio = 'P1' if vis and d_etat != 'utile' and 'sans_image_locale' in causes else 'P2' if vis and causes else 'P3' if causes else '-'
    # lot 2 : nature du manque pour un P1 (même définition qu'au lot 1, pour suivre les 2 432)
    besoin = '-' if prio != 'P1' else 'indice_court_existant' if propres else ('a_localiser_sans_secteur' if not zone else 'secteur_seul')
    rows.append({'id': p['id'], 'nom': p['nom'], 'categorie': p['cat'], 'sous_type': p['sous'], 'zone': zone, 'visible_par_defaut': 'oui' if vis else 'non',
                 'genre': genre, 'media_nature': nat, 'media_disponibilite': dispo, 'miniature': th or '-', 'pictogramme': p.get('icon', ''),
                 'description': d_etat, 'indice_avant': indice_avant, 'indice_apres': indice_1er, 'besoin_p1': besoin, 'cause': ' + '.join(causes) or '-', 'action_recommandee': ' ; '.join(actions) or '-', 'priorite': prio})
    for vk in (('visibles' if vis else 'masques'), 'tous'):
        t = tot[vk]; t['reperes'] += 1; t['media:' + nat] += 1; t['dispo:' + dispo] += 1; t['desc:' + d_etat] += 1; t['genre:' + genre] += 1; t['prio:' + prio] += 1
        t['besoin_p1:' + besoin] += 1; t['indice_avant:' + indice_avant] += 1; t['indice_apres:' + indice_1er] += 1
        if th: t['miniature:' + th] += 1
    tot['cat:' + p['cat'] + (':visibles' if vis else ':masques')]['reperes'] += 1
    for k in ('media:' + nat, 'desc:' + d_etat, 'indice_avant:' + indice_avant, 'indice_apres:' + indice_1er, 'prio:' + prio): tot['cat:' + p['cat'] + (':visibles' if vis else ':masques')][k] += 1

rows.sort(key=lambda r: (r['priorite'], r['categorie'], r['sous_type'], r['nom'], r['id']))
with open(os.path.join(OUT, 'audit.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()), delimiter=';'); w.writeheader(); w.writerows(rows)
pictos = {f'{c}/{s}': Counter(p.get('icon') for p in L).most_common(1)[0][0] for (c, s), L in par_sous.items()}
partage = Counter(pictos.values())
json.dump({'source': 'app/www/data/carte.json (paquet construit), visibles avec « Tout afficher » et les options par défaut',
           'reperes_hors_etiquettes': len(P), 'visibles': len(visibles), 'premier_lancement': V.get('premierLancement'),
           'totaux': {k: dict(v) for k, v in sorted(tot.items())},
           'sous_types': len(par_sous), 'pictogrammes_distincts': len(partage), 'pictogrammes_partages': dict(partage.most_common(12)),
           'phrases_generiques_par_sous_type': {f'{c}/{s}': sorted(g) for (c, s), g in generiques.items() if g}},
          open(os.path.join(OUT, 'totaux.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(f"{len(rows)} repères audités ({len(visibles)} visibles) -> {OUT}/audit.csv")
