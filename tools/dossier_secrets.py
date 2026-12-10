#!/usr/bin/env python3
"""Lot 2 (08/12) : enrichit le dossier « secrets » de data/dossiers.json à partir de la
recherche rapports/lot2/recherche.json (77 entrées : procédure, prérequis, récompense).

Usage : python3 tools/dossier_secrets.py [rapports/lot2/recherche.json]

- Les items existants qui traitent du même sujet sont complétés (même repère carte).
- Les nouvelles entrées sont rangées dans des sections thématiques.
- La section « Trésors et messages » n'est pas touchée (corrigée par le lot 3).
- Lien carte uniquement vers un repère existant de data/carte-ogm.json.
- Rien n'est ajouté qui ne figure pas dans la recherche.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'rapports/lot2/recherche.json'
E = json.loads(SRC.read_text())
DOS = ROOT / 'data/dossiers.json'
data = json.loads(DOS.read_text())
D = next(d for d in data['dossiers'] if d['slug'] == 'secrets')
IDS = {l['id'] for l in json.loads((ROOT / 'data/carte-ogm.json').read_text())['lieux']}

def point(s):
    s = s.strip()
    return s if not s or s[-1] in '.!?»)' else s + '.'

def texte(e):
    parts = []
    if e['emplacement'].strip():
        parts.append('Où : ' + point(e['emplacement']))
    pr = e['prerequis'].strip()
    if pr and not pr.lower().startswith('aucun'):
        parts.append('Avant : ' + point(pr))
    proc = [p.strip() for p in e['procedure'] if p.strip()]
    if len(proc) == 1:
        parts.append(point(proc[0]))
    elif proc:
        parts.append(' '.join(f'{i + 1}) {point(p)}' for i, p in enumerate(proc)))
    rc = e['recompense'].strip()
    if rc and not rc.lower().startswith('aucun'):
        parts.append('Récompense : ' + point(rc))
    d = ' '.join(parts)
    if e['fiabilite'].startswith('à conf'):
        d += ' (à confirmer)'
    return d

def repere(e):
    for m in re.findall(r'[a-z]+(?:-[a-z]+)*-\d{3}', e['deja_sur_le_site']):
        if m in IDS:
            return 'o-' + m
    return None

def item(i, t=None):
    e = E[i]
    it = {'t': t or e['nom_fr'], 'd': texte(e)}
    c = repere(e)
    if c:
        it['carte'] = c
    return it

# items existants complétés par l'entrée correspondante (clé = repère carte existant)
FUSION = {
    'o-random-event-017': 8,   # Skunk Apeology 101 -> quête de Kirk
    'o-random-event-063': 10,  # rencontre extraterrestre -> OVNI et sauvetage
    'o-random-event-092': 13,  # femme fantôme -> voiture hantée
    'o-random-event-074': 31,  # rituel du sacrifice -> rituel de l'autel
    'o-hidden-package-076': 5, # nid sur le mât -> vrai œuf de Pâques
    'o-random-event-038': 36,  # chien en jet-ski -> Cool Dog
    'o-random-event-093': 38,  # fantômes du phare -> vaisseau fantôme
    'o-hidden-package-022': 24,  # QR code -> The Final Flush
}
deja = set(FUSION.values())
for sec in D['sections']:
    for it in sec.get('items', []):
        i = FUSION.get(it.get('carte'))
        if i is not None and 'fusion' not in it:
            it['d'] = texte(E[i])

def ajoute(titre_sec, ids):
    sec = next(s for s in D['sections'] if s['titre'] == titre_sec)
    sec['items'] += [item(i) for i in ids if i not in deja]
    deja.update(ids)

# sections existantes complétées
ajoute('Créatures et légendes', [9])
ajoute("Clins d'œil cachés", [44, 45, 72, 73, 75])

# nouvelles sections : la mise en avant en tête, les autres avant « Trésors et messages »
tete = {'titre': 'Les secrets les plus recherchés', 'icon': 'star',
        'intro': "La tenue rouge surnommée « Casa de Papel », le portail vers le Vice City de 2002 et les deux radios cachées, avec la marche à suivre complète.",
        'items': [item(0), item(1), item(2), item(3), item(4)]}
deja.update([0, 1, 2, 3, 4])
NOUV = [
    ('Bonus permanents cachés', 'bolt',
     "Ces secrets augmentent pour de bon la vie, l'endurance, le Focus ou la force. Certains se ratent si tu avances trop dans l'histoire.",
     [25, 26, 27, 28, 29]),
    ('Quêtes et rencontres cachées', 'target', None,
     [11, 12, 14, 17, 20, 21, 32, 33, 34, 42, 43, 46]),
    ('Codes, cachettes et objets uniques', 'secret', None,
     [18, 19, 22, 23, 35, 39, 40, 41, 48, 52, 30, 53, 54]),
    ('Clins d’œil au cinéma et aux séries', 'eye', None,
     [6, 7, 15, 16, 37, 49, 50, 51, 56, 57, 61, 63, 71]),
    ('Clins d’œil à Rockstar et aux anciens GTA', 'sparkle', None,
     [47, 55, 58, 59, 60, 62, 64, 65, 66, 67, 68, 69, 70, 74, 76]),
]
idx = next(k for k, s in enumerate(D['sections']) if s['titre'] == 'Trésors et messages')
nouv = []
for titre, ic, intro, ids in NOUV:
    s = {'titre': titre, 'icon': ic}
    if intro:
        s['intro'] = intro
    s['items'] = [item(i) for i in ids if i not in deja]
    deja.update(ids)
    nouv.append(s)
nouv.append({'titre': 'Ce qui varie selon les sources', 'icon': 'info', 'warn': True,
             'texte': "Quelques détails diffèrent d'un guide à l'autre, nous les donnons tous sans trancher : le code de la base OVNI change d'une partie à l'autre (2134, 2314, 1324…) ; Satan apparaît entre minuit et 4 h (Dexerto) ou entre 22 h et 4 h (Beebom) ; la prime de Hyde Island vaut 15 000 $ en liquide + 15 000 $ sur BuckMe (MeowDB) ou 25 000 $ (Beebom) ; certaines armes données par Alvan West selon Beebom sont aussi vendues ailleurs ; pour la radio du Vault, VGC parle d'une seule affiche alors que la carte compte 3 repères."})
D['sections'][idx:idx] = nouv
D['sections'].insert(0, tete)
manque = sorted(set(range(len(E))) - deja)
assert not manque, manque

D['reponse'] = ("Leonida cache des rencontres étranges (Bigfoot, OVNI, Satan, fantômes), des quêtes secrètes qui donnent des bonus permanents, "
                "une tenue rouge surnommée « Casa de Papel », un portail vers le Vice City de 2002 et des dizaines de clins d'œil. "
                "Beaucoup se déclenchent seul, de nuit ou à partir d'un chapitre précis : chaque fiche donne l'endroit, les conditions, les étapes et la récompense.")
D['desc'] = ("Tous les secrets et Easter eggs de GTA 6 avec la marche à suivre : tenue « Casa de Papel », portail Vice City 2002, "
             "radios cachées, OVNI, Satan, bonus permanents et clins d'œil.")
D['seo'] = "Secrets et Easter eggs GTA 6 : Casa de Papel, portail Vice City, OVNI, Satan"
faq = [
    ['Comment avoir la tenue « Casa de Papel » dans GTA 6 ?', texte(E[0]).split(' Récompense')[0]],
    ['Où est le portail vers le Vice City de 2002 ?', "Il s'ouvre au Réacteur 2 de la centrale T.H. après l'énigme des 12 sous-stations ; la marche à suivre complète est dans la section « Les secrets les plus recherchés »."],
    ['Quels secrets donnent des bonus permanents ?', "Le combat contre Satan (vie), le sauvetage de l'extraterrestre (vie, endurance et Focus), le rhum de Shirley et le défi des iguanes (Focus), la fraise mutante de Kyle (endurance), plus deux bonus encore à confirmer."],
]
vus = {q for q, _ in D['faq']}
D['faq'] += [f for f in faq if f[0] not in vus]
urls = {u for _, u in D['sources']}
for e in E:
    for s in e['sources']:
        if s['url'] in urls:
            continue
        urls.add(s['url'])
        nom = s['titre'].replace(' – ', ' : ')
        if 'extrait' in s['ce_qu_elle_dit'] or 'non accessible' in s['ce_qu_elle_dit']:
            nom += ' (consulté via un extrait de recherche)'
        D['sources'].append([nom, s['url']])
D['maj'] = '2026-12-08'
for l in ['dossiers/100-pour-cent/', 'dossiers/trophees/']:
    if l not in D['liens']:
        D['liens'].append(l)
DOS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
n = sum(len(s.get('items', [])) for s in D['sections'])
print(f'secrets : {len(D["sections"])} sections, {n} items, {len(D["sources"])} sources')
