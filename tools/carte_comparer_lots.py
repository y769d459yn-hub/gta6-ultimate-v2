#!/usr/bin/env python3
"""Comparaison des versions de la carte avec une méthode identique (lot 6.1, 31/12/2026).

Pour chaque version : <nom>.carte.json (data/carte.json du paquet construit), <nom>.vis.json (tools/carte-visibles.cjs :
repères visibles avec « Tout afficher » et les options par défaut) et <nom>-audit/totaux.json (tools/carte_audit.py).
Les mêmes outils, dans leur version actuelle, sont appliqués à chaque version : seules les données changent.

Usage : python3 tools/carte_comparer_lots.py <dossier> lot1 lot2 … > comparaison.json
Aucune donnée personnelle : seules les données publiques de la carte sont lues.
"""
import json, os, re, sys

DIR, NOMS = sys.argv[1], sys.argv[2:]
# proposition (à valider) : repères dont le pictogramme, le nom et l'enseigne suffisent sur place (bâtiment, point de départ
# signalé en jeu, zone d'événement) ; les objets cachés à trouver ont, eux, besoin d'une photo du lieu
SANS_PHOTO_UTILE = {'commerces', 'services', 'missions', 'activites'}

def mesure(nom):
    D = json.load(open(os.path.join(DIR, nom + '.carte.json'), encoding='utf8'))
    V = json.load(open(os.path.join(DIR, nom + '.vis.json'), encoding='utf8'))
    T = json.load(open(os.path.join(DIR, nom + '-audit', 'totaux.json'), encoding='utf8'))['totaux']['visibles']
    P = [f['properties'] for f in D['features'] if not f['properties'].get('label')]
    vis = set(V['visibles']); PV = [p for p in P if p['id'] in vis]
    # ensemble compté par l'audit du lot 6 (tools : fiab6) : sans doublon ni « non vérifié », MAIS avec les repères hors version
    lot6 = [p for p in P if not p.get('dbl') and not p.get('commu') and p.get('fi') != 'nonverif']
    n = lambda L, f: sum(1 for p in L if f(p))
    sans_img = lambda p: not p.get('img')
    pos_non_exacte = lambda p: p.get('precision') != 'exacte'
    sect_est = lambda p: bool(re.search(r'secteur estim', str(p.get('ind') or '') + ' ' + str(p.get('desc') or ''), re.I))
    m = {k.split(':', 1)[1]: v for k, v in T.items() if k.startswith('media:')}
    d = {k.split(':', 1)[1]: v for k, v in T.items() if k.startswith('dispo:')}
    return {
        'reperes_hors_etiquettes': len(P), 'visibles_par_defaut': len(PV), 'hors_version': n(P, lambda p: p.get('hv')),
        'doublons': n(P, lambda p: p.get('dbl')), 'non_verifies_masques': n(P, lambda p: p.get('fi') == 'nonverif'),
        'ensemble_audit_lot6': len(lot6), 'dont_hors_version': n(lot6, lambda p: p.get('hv')),
        'visibles': {
            'sans_image_integree': n(PV, sans_img), 'position_non_exacte': n(PV, pos_non_exacte), 'secteur_estime_affiche': n(PV, sect_est),
            'p1_methode_lots_1_3': T.get('prio:P1', 0), 'descriptions_utiles': T.get('desc:utile', 0),
            'medias': {
                'photo_integree_objet_exact': m.get('modele_exact', 0), 'photo_integree_representative': m.get('modele_representatif', 0),
                'photo_integree_du_lieu': m.get('photo_du_lieu', 0), 'illustration': m.get('illustration', 0),
                'capture_externe_non_autorisee': m.get('capture_du_point_distante', 0), 'aucune': m.get('aucune', 0),
                'fichier_indisponible_dans_le_paquet': d.get('absent', 0) + d.get('echec_decodage', 0) + d.get('exclu_du_paquet', 0)},
            'sans_image_dont_pictogramme_suffisant_proposition': n(PV, lambda p: sans_img(p) and p['cat'] in SANS_PHOTO_UTILE),
            'sans_image_dont_photo_du_lieu_utile': n(PV, lambda p: sans_img(p) and p['cat'] not in SANS_PHOTO_UTILE)},
        'ensemble_lot6': {'sans_image': n(lot6, sans_img), 'position_non_exacte': n(lot6, pos_non_exacte)},
        # contenu par repère, pour la vérification « aucune perte » d'une version à la suivante
        '_par_id': {f['properties']['id']: {'img': f['properties'].get('img') or '', 'desc': str(f['properties'].get('desc') or '').strip(), 'ind': str(f['properties'].get('ind') or '').strip(), 'precision': f['properties'].get('precision'), 'xy': tuple(round(c, 1) for c in f['geometry']['coordinates'])} for f in D['features'] if not f['properties'].get('label')},
    }

R = {nom: mesure(nom) for nom in NOMS}
# pertes d'une version à la suivante : repère disparu, photo retirée, description ou indice vidé, précision dégradée
RANG = {'exacte': 3, 'zone': 2, 'region': 1, 'inconnue': 0}
pertes = {}
for a, b in zip(NOMS, NOMS[1:]):
    A, B = R[a]['_par_id'], R[b]['_par_id']; L = {'reperes_disparus': [], 'photo_retiree': [], 'description_videe': [], 'indice_vide': [], 'precision_degradee': [], 'position_deplacee': []}
    for i, x in A.items():
        y = B.get(i)
        if y is None: L['reperes_disparus'].append(i); continue
        if x['img'] and not y['img']: L['photo_retiree'].append(i)
        if x['desc'] and not y['desc']: L['description_videe'].append(i)
        if x['ind'] and not y['ind']: L['indice_vide'].append(i)
        if RANG.get(y['precision'], 0) < RANG.get(x['precision'], 0): L['precision_degradee'].append(i)
        if x['xy'] != y['xy']: L['position_deplacee'].append(i)
    pertes[f'{a}→{b}'] = {k: {'nombre': len(v), 'ids': v[:40]} for k, v in L.items()}
for r in R.values(): r.pop('_par_id')
json.dump({'methode': __doc__.strip().splitlines()[0], 'versions': R, 'pertes': pertes}, sys.stdout, ensure_ascii=False, indent=1)
