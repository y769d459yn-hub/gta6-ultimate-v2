"""Base de recherche interne : emplacements d'Open GTA 6 Map NON affichés sur la carte (preuves insuffisantes ou type écarté).

Usage : python3 tools/carte_en_attente.py <locations.json d'Open GTA 6 Map> [révision]
Écrit rapports/carte/en-attente.json (jamais publié sur le site, jamais lu par le build).

Chaque emplacement garde son identifiant d'origine, ses coordonnées converties dans le repère de la carte,
son nom et sa description d'origine (anglais), la raison de sa mise en attente et son historique :
  - « vu_le » : première révision où il a été vu en attente ;
  - « capture_depuis » : révision où une capture en jeu est apparue en amont (→ candidat à l'intégration) ;
  - « preuves » : sources indépendantes trouvées pendant le suivi quotidien (à remplir à la main : url, date, ce qu'elle montre).
Un emplacement n'est jamais supprimé de cette base : s'il disparaît en amont, il passe en « retire_amont ».
Rien ici n'est confirmé : la base sert à chercher des captures, vidéos, guides et sources indépendantes."""
import json, os, sys, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from traduction_carte import traduire_nom

SRC = sys.argv[1]
REV = sys.argv[2] if len(sys.argv) > 2 else ''
OUT = os.path.join(ROOT, 'rapports', 'carte', 'en-attente.json')
L = json.load(open(SRC))

# déjà sur la carte : import Open GTA 6 Map, cartes à collectionner, flamants
sur_carte = {l['id'] for l in json.load(open(os.path.join(ROOT, 'data', 'carte-ogm.json')))['lieux']}
C = json.load(open(os.path.join(ROOT, 'data', 'cartes.json')))
cartes = {r['id'].removeprefix('o-') for k in ('cartes', 'reperes') for r in C[k]}
F = json.dumps(json.load(open(os.path.join(ROOT, 'data', 'flamants.json'))))
DOUBLONS = json.load(open(os.path.join(ROOT, 'tools', 'carte-doublons.json')))['doublons']
UTILITAIRES = {'Bus stop', 'Bus Stop', 'ATM', 'EV charger', 'City / Town', 'helipad', 'Helipad'}

def raison(l):
    t = l.get('type', '')
    if t in UTILITAIRES: return 'type utilitaire (non affiché par choix)'
    if t == 'Cocaine Flamingo' or 'flamingo' in l.get('name', '').lower(): return 'flamant : suivi dans data/flamants.json'
    if t.endswith(' card') or t == 'Collectible card': return 'carte à collectionner : à rattacher (lot 1b, tools/cartes.py)'
    if l['id'] in DOUBLONS: return 'doublon probable (tools/carte-doublons.json)'
    if not l.get('screenshot'): return 'sans capture en jeu'
    return 'à examiner'

avant = {}
if os.path.exists(OUT):
    avant = {e['id']: e for e in json.load(open(OUT))['emplacements']}

vus, out = set(), []
for l in L:
    i = l['id']
    if i in sur_carte or i in cartes or f'o-{i}' in F: continue
    vus.add(i)
    a = avant.get(i, {})
    e = {'id': i, 'type': l.get('type', ''), 'nom': l.get('name', '').strip(), 'nom_fr': traduire_nom(l.get('name', '').strip()),
         'x': round(32 * l['x'] - 16385), 'y': round(16385 - 32 * l['y']), 'zone': l.get('area') or '',
         'description': l.get('description') or '', 'capture': 1 if l.get('screenshot') else 0,
         'raison': raison(l), 'vu_le': a.get('vu_le') or REV, 'preuves': a.get('preuves', [])}
    if l.get('source_urls'): e['sources_amont'] = l['source_urls']
    if i in DOUBLONS: e['doublon_de'] = DOUBLONS[i]
    if e['capture'] and not a.get('capture') and a: e['capture_depuis'] = REV
    elif a.get('capture_depuis'): e['capture_depuis'] = a['capture_depuis']
    out.append(e)
for i, a in avant.items():
    if i not in vus and i not in sur_carte and i not in cartes:  # publié entre-temps (carte ou cartes à collectionner) : sort de la base
        a = dict(a); a['raison'] = 'retire_amont'; out.append(a)

par_type = collections.Counter(e['type'] for e in out if e['raison'] == 'sans capture en jeu')
res = {
    'info': "Base de recherche interne (non publiée) : emplacements d'Open GTA 6 Map (fbritoferreira/gta6, CC BY 4.0) non affichés sur la carte. "
            "Aucun n'est considéré comme confirmé. Un emplacement rejoint la carte seulement avec une capture en jeu ou deux sources indépendantes "
            "(GTABase et GTA Wiki recopient Open GTA 6 Map : elles ne comptent pas comme seconde source).",
    'revision': REV, 'total': len(out),
    'par_raison': dict(collections.Counter(e['raison'] for e in out).most_common()),
    'sans_capture_par_type': dict(par_type.most_common()),
    'candidats': [e['id'] for e in out if e.get('capture_depuis') or e.get('preuves')],
    'emplacements': sorted(out, key=lambda e: (e['raison'], e['type'], e['id'])),
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=0)
print(f"{len(out)} emplacements en attente · {res['par_raison']}")
print('sans capture, par type :', dict(par_type.most_common(12)))
print('candidats à intégrer :', len(res['candidats']))
