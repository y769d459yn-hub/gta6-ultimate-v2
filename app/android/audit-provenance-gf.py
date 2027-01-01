#!/usr/bin/env python3
"""Rapprochement de provenance de l'index Android d'audit, sans autorisation de diffusion.

Les appartenances sont des indices documentaires, pas des preuves de licence
ni d'exactitude. N'écrit aucun fichier dans les sources ou le paquet web.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import tempfile

def read(path):
    raw = path.read_bytes()
    return json.loads(raw), hashlib.sha256(raw).hexdigest()

def unique_ids(items, prefix=''):
    ids = set()
    for item in items:
        value = item['id']
        if not isinstance(value, str) or not value.strip():
            raise ValueError('Identifiant source invalide.')
        value = prefix + value
        if value in ids:
            raise ValueError('Identifiant source dupliqué : ' + value)
        ids.add(value)
    return ids

def source_sets(source):
    inputs = {}
    def load(name):
        data, digest = read(source / name)
        inputs[name] = digest
        return data
    ogm = load('carte-ogm.json')
    wiki = load('carte-ajouts-wiki.json')
    flamingos = load('flamants.json')
    cards = load('cartes.json')
    edits = load('carte-ogm-retouches.json')
    return {
        'ogm': unique_ids(ogm['lieux'], 'o-'),
        'wiki_import': unique_ids(wiki['lieux'], 'o-'),
        'flamants': unique_ids(flamingos['ajouts'], 'o-'),
        'cartes_mixtes': unique_ids(cards['cartes'] + cards['reperes']),
        'retouches_ogm': {'o-' + k for k in edits['retouches']},
    }, inputs

def reconcile(index, sets):
    counts = Counter()
    tags = Counter()
    conflicts = Counter()
    records = []
    seen = set()
    for feature in index['features']:
        p = feature['properties']
        ident = p['id']
        if not isinstance(ident, str) or not ident.strip() or ident in seen:
            raise ValueError('Identifiant vide, invalide ou dupliqué dans le paquet : ' + str(ident))
        seen.add(ident)
        tag = p.get('src') or '(absent)'
        memberships = sorted(name for name, ids in sets.items() if ident in ids)
        evidence = set(memberships)
        # Priorité aux rapprochements explicites et potentiellement mixtes.
        # Les appartenances simultanées sont conservées dans chaque ligne.
        if 'wiki_import' in evidence:
            group = 'import_wiki_explicite'
        elif 'cartes_mixtes' in evidence:
            group = 'cartes_mixtes_avec_ogm' if 'ogm' in evidence else 'cartes_mixtes_sans_ogm'
        elif 'flamants' in evidence:
            group = 'flamants_revision_a_verifier'
        elif 'ogm' in evidence:
            group = 'ogm_avec_retouches' if 'retouches_ogm' in evidence else 'ogm_sans_retouches_identifiees'
        elif tag == 'wiki':
            group = 'etiquette_wiki_sans_rapprochement'
        else:
            group = 'sans_rapprochement'
        flags = ['droits_sous_jacents_non_etablis', 'exactitude_non_verifiee']
        if 'wiki_import' in evidence and tag == 'ogm':
            flags.append('etiquette_ogm_import_wiki')
        if tag == 'ogm' and 'ogm' not in evidence:
            flags.append('etiquette_ogm_sans_appartenance_au_fichier_ogm')
        if 'cartes_mixtes' in evidence: flags.append('sources_multiples')
        if 'retouches_ogm' in evidence: flags.append('retouches_a_examiner')
        if 'flamants' in evidence: flags.append('licence_revision_ancienne_a_verifier')
        if not memberships: flags.append('source_a_etablir')
        if 'ogm' in evidence: flags.append('licence_limitee_au_contenu_original')
        # Fingerprint includes all emitted fields, not just the ID or source tag.
        digest = hashlib.sha256(json.dumps(feature, ensure_ascii=False, sort_keys=True,
                                           separators=(',', ':')).encode()).hexdigest()
        counts[group] += 1
        tags[tag] += 1
        conflicts.update(flags)
        records.append({'id': ident, 'sha256_feature': digest, 'src_declare': tag,
                        'appartenances': memberships, 'groupe': group, 'revues': flags,
                        'distribution_autorisee': False})
    return {'nombre': len(records), 'groupes': dict(sorted(counts.items())),
            'etiquettes': dict(sorted(tags.items())), 'revues': dict(sorted(conflicts.items())),
            'reperes': records, 'distribution_autorisee': False,
            'limites': 'Rapprochement par identifiants uniquement ; ni droits, ni fidélité des données, ni conformité Google établis.'}

def audit(source, bundle, report):
    source, bundle, report = source.resolve(), bundle.resolve(), report.resolve()
    if report.is_relative_to(bundle) or report.is_relative_to(source):
        raise ValueError('Le rapport doit rester hors des sources et du paquet web.')
    if report.exists():
        raise ValueError('Refus d’écraser un rapport existant.')
    sets, inputs = source_sets(source)
    index, digest = read(bundle / 'data/carte.json')
    result = reconcile(index, sets)
    result['sha256_sources'] = inputs
    result['sha256_index'] = digest
    result['nombre_identifiants_sources'] = {k: len(v) for k, v in sets.items()}
    with report.open('x', encoding='utf-8') as out:
        json.dump(result, out, ensure_ascii=False, indent=2)
        out.write('\n')
    print(json.dumps({k:v for k,v in result.items() if k != 'reperes'}, ensure_ascii=False, indent=2))

def self_test():
    sets = {'ogm': {'o-a','o-b','o-c'}, 'wiki_import': {'o-d'}, 'flamants': {'o-e'},
            'cartes_mixtes': {'o-c','o-f'}, 'retouches_ogm': {'o-b'}}
    feats = [{'properties': {'id': i, 'src': s}} for i,s in
             [('o-a','ogm'),('o-b','ogm'),('o-c','ogm'),('o-d','ogm'),('o-e','ogm'),
              ('o-f','ogm'),('g','wiki'),('h',None)]]
    r = reconcile({'features': feats}, sets)
    assert r['nombre'] == 8 and len(r['groupes']) == 8
    assert r['revues']['etiquette_ogm_import_wiki'] == 1
    assert r['revues']['etiquette_ogm_sans_appartenance_au_fichier_ogm'] == 3
    assert r['reperes'][2]['appartenances'] == ['cartes_mixtes', 'ogm']
    assert not r['distribution_autorisee'] and not any(x['distribution_autorisee'] for x in r['reperes'])
    changed = {'features': [dict(feats[0], geometry={'coordinates':[1,2]})]}
    assert reconcile(changed, sets)['reperes'][0]['sha256_feature'] != r['reperes'][0]['sha256_feature']
    try:
        reconcile({'features': feats + feats[:1]}, sets)
    except ValueError:
        pass
    else:
        raise AssertionError('Identifiant dupliqué accepté')
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)
        for directory in ('source','bundle'):
            (base / directory).mkdir()
        for path in (base/'source'/'rapport.json',base/'bundle'/'rapport.json'):
            try:
                audit(base/'source',base/'bundle',path)
            except ValueError:
                pass
            else:
                raise AssertionError('Rapport accepté dans les données')
    print('Autotest provenance réussi : huit groupes, chevauchements, empreintes, doublons et isolation.')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-data', type=Path)
    parser.add_argument('--bundle', type=Path)
    parser.add_argument('--rapport', type=Path)
    parser.add_argument('--self-test', action='store_true')
    args = parser.parse_args()
    if args.self_test:
        self_test()
    elif all((args.source_data,args.bundle,args.rapport)):
        audit(args.source_data,args.bundle,args.rapport)
    else:
        parser.error('Préciser --self-test ou --source-data, --bundle et --rapport.')
