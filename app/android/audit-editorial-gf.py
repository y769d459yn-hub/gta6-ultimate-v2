#!/usr/bin/env python3
"""Inventaire éditorial Android : références, rapprochements et empreintes.
Aucune citation ne vaut autorisation. Ne copie aucun texte de guide dans le rapport.
Le paquet analysé est un brouillon ; ce contrôle ne donne jamais un feu vert.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import tempfile
from urllib.parse import urlsplit

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def fingerprint(obj):
    return sha(json.dumps(obj, ensure_ascii=False, sort_keys=True,
                          separators=(',', ':')).encode())

def index(rows, field):
    result = {}
    for row in rows:
        ident = row[field]
        if not isinstance(ident, str) or not re.fullmatch(r'[a-zA-Z0-9._-]{1,250}', ident):
            raise ValueError('Identifiant éditorial invalide.')
        if ident in result:
            raise ValueError('Identifiant éditorial dupliqué : ' + ident)
        result[ident] = row
    return result

def source_refs(row, key, registry):
    refs = row.get(key) or []
    if not isinstance(refs, list):
        raise ValueError('Liste de références invalide.')
    result = []
    for ref in refs:
        if isinstance(ref, str):
            if ref in registry:
                url = registry[ref].get('u', '')
                typ = 'registre'
            else:
                url = ref
                typ = 'libelle_non_resolu'
            label = ref
        elif isinstance(ref, dict):
            label = ref.get('nom') or ref.get('url') or ''
            url = ref.get('url') or ''
            typ = 'reference_directe'
        elif isinstance(ref,list) and len(ref)==2:
            label,url=ref
            typ='reference_directe'
        else:
            raise ValueError('Référence éditoriale invalide.')
        if not isinstance(label, str) or not isinstance(url, str):
            raise ValueError('Référence éditoriale invalide.')
        parsed = urlsplit(url)
        domain = parsed.hostname if parsed.scheme in ('http', 'https') else None
        if typ == 'libelle_non_resolu' and domain:
            typ = 'url_directe'
        # Seuls le libellé de source et le domaine sont conservés, pas le texte.
        result.append({'ref': label, 'type': typ, 'domaine': domain})
    return result

def audit(source, app_data, bundle, report):
    source, app_data, bundle, report = (p.resolve() for p in (source, app_data, bundle, report))
    if any(report.is_relative_to(p) for p in (source, app_data, bundle)):
        raise ValueError('Le rapport doit rester hors des sources et du paquet web.')
    if report.exists():
        raise ValueError('Refus d’écraser un rapport existant.')
    inputs = {}
    def load(name, parent=source):
        raw = (parent / name).read_bytes()
        inputs[('app/donnees/' if parent == app_data else 'data/' if parent == source else 'www/data/')+name] = sha(raw)
        return json.loads(raw)
    ui = load('ui-donnees.json', bundle/'data')
    reg = load('sources.json')
    missions = index(load('missions.json')['missions'], 'id')
    guide = load('missions-guide.json')['missions']
    ordre = load('missions-ordre.json')['missions']
    armes = index(load('armes.json')['armes'], 'id')
    perf = load('armes-perf.json')['armes']
    catalogue = load('catalogue.json')
    veh = index(catalogue['vehicules'], 'slug')
    veh_fiches = catalogue['fiches']
    veh_guide = index(load('vehicules.json'), 'slug')
    correctifs = load('catalogue-correctifs.json')['vehicules']
    stats = load('vehicules-stats-jeu.json')['vehicules']
    complements = index(load('vehicules-complements.json')['correctifs'], 'slug')
    ni = load('vehicules-niadb.json', app_data)['vehicules']
    gb = load('vehicules-gtabase.json', app_data)['vehicules']
    codes = index(load('codes.json')['codes'], 'id')
    astuces = index(load('astuces.json'), 'slug')
    garages = index(load('garages.json')['proprietes'], 'id')
    records = []
    counts = {}
    def append(section, ident, emitted, source_row, source_key, memberships, flags, page):
        refs = source_refs(source_row, source_key, reg) if source_row else []
        flags = list(flags)
        if not source_row:
            flags.append('source_principale_non_rapprochee')
        if not refs:
            flags.append('references_absentes')
        if any(x['type'] == 'libelle_non_resolu' for x in refs):
            flags.append('libelles_a_resoudre')
        flags += ['droits_non_etablis', 'exactitude_non_verifiee']
        page_path = bundle/page
        if not page_path.is_file():
            flags.append('page_non_rapprochee')
        rec = {'rubrique': section, 'id': ident, 'empreinte_ui_sha256': fingerprint(emitted) if emitted is not None else None,
               'empreinte_source_sha256': fingerprint(source_row) if source_row else None,
               'page': page, 'empreinte_page_sha256': sha(page_path.read_bytes()) if page_path.is_file() else None,
               'appartenances': sorted(memberships), 'references_declarees': refs, 'revues': sorted(set(flags)),
               'distribution_autorisee': False}
        records.append(rec)
        entry = counts.setdefault(section, Counter())
        entry['nombre'] += 1
        entry.update(rec['revues'])
    for ident,row in index(ui['missions'],'id').items():
        src = missions.get(ident)
        members = {'missions.json'} if src else set()
        flags = []
        if ident in guide:
            members.add('missions-guide.json')
            flags.append('guide_detaille_tiers_traduit')
        if ident in ordre:
            members.add('missions-ordre.json')
        if row.get('rs') or row.get('et'):
            flags.append('texte_guide_compact_a_revoir')
        append('missions',ident,row,src,'sources',members,flags,f'missions/{ident}/index.html')
    for ident,row in index(ui['armes'],'id').items():
        src = armes.get(ident)
        members = {'armes.json'} if src else set()
        flags = []
        if src and isinstance(src.get('fiche'),dict):
            flags.append('fiche_tiers_traduite')
            if src['fiche'].get('description'):
                flags.append('description_tiers_a_revoir')
        if src and src.get('variantes'):
            flags.append('variantes_a_revoir')
        if ident in perf:
            members.add('armes-perf.json')
            flags.append('performances_sources_mixtes_a_revoir')
        append('armes',ident,row,src,'sources_existence',members,flags,f'armes/{ident}/index.html')
    for ident,row in index(ui['vehicules'],'s').items():
        src = veh.get(ident) or veh_guide.get(ident)
        members = {n for n, d in (
            ('catalogue.json:vehicules',veh), ('catalogue.json:fiches',veh_fiches), ('vehicules.json',veh_guide),
            ('catalogue-correctifs.json',correctifs), ('vehicules-stats-jeu.json',stats),
            ('vehicules-complements.json',complements), ('app/donnees/vehicules-niadb.json',ni),
            ('app/donnees/vehicules-gtabase.json',gb)) if ident in d}
        flags = []
        if ident in veh:
            flags.append('catalogue_sources_tierces')
        if ident in veh_fiches:
            flags.append('fiche_detaillee_a_revoir')
        if ident in veh_guide:
            flags.append('guide_vehicule_a_revoir')
        if any(row.get(k) is not None for k in ('st','px','pl','tr','ra','po','ins')):
            flags.append('caracteristiques_techniques_a_revoir')
        append('vehicules',ident,row,src,'sources',members,flags,f'vehicules/{ident}/index.html')
    for section, rows, ident_key, src_rows, key, pagefn, flags in (
        ('codes',ui['codes'],'id',codes,'sources',lambda _: 'codes/index.html',['controle_documentaire_sans_test_jeu']),
        ('astuces',ui['astuces'],'s',astuces,'sources',lambda i:f'astuces/{i}/index.html',['redaction_et_sources_a_verifier']),
        ('garages',ui['garages']['liste'],'id',garages,'sources',lambda i:f'encyclopedie/garages/{i}/index.html',['prix_et_conditions_a_verifier']),
        ('collections',ui['collections'],'s',{},'sources',lambda i:f'collection/{i}/index.html',['identifiants_issues_de_la_carte']),
    ):
        for ident,row in index(rows,ident_key).items():
            src = src_rows.get(ident)
            memberships = [section+'.json'] if src else []
            if section == 'collections':
                memberships = ['www/data/carte.json','collection/index.html']
            append(section,ident,row,src,key,memberships,flags,pagefn(ident))
    # Les autres rubriques sont des pages HTML plutôt que des listes compactes.
    for section, filename, listkey, idkey, pagefn in (
        ('lieux','lieux.json',None,'id',lambda i:f'lieux/{i}/index.html'),
        ('dossiers','dossiers.json','dossiers','slug',lambda i:f'dossiers/{i}/index.html'),
        ('encyclopedie','encyclopedie.json',None,'slug',lambda i:f'encyclopedie/{i}/index.html'),
        ('actualites','actualites.json',None,'slug',lambda i:f'actualites/{i}/index.html'),
        ('glitchs','glitchs.json','glitchs','slug',lambda i:f'glitchs/{i}/index.html'),
    ):
        data = load(filename)
        if listkey:
            data = data[listkey]
        for ident,src in index(data,idkey).items():
            page = pagefn(ident)
            if (bundle/page).is_file():
                append(section,ident,ui.get('secrets') if section=='dossiers' and ident=='secrets' else None,
                       src,'sources',[filename],['redaction_et_sources_a_verifier'],page)
    # Ne pas confondre inventaire des enregistrements et inventaire des pages.
    # Les autres pages (index, variantes, redirections, sous-dossiers) ne sont pas
    # automatiquement rapprochées ni approuvées.
    covered = {r['page'] for r in records if r['empreinte_page_sha256']}
    paths = {str(f.relative_to(bundle)) for f in bundle.rglob('*.html')}
    uncovered = sorted(paths - covered)
    result = {'distribution_autorisee':False, 'empreintes_entrees_sha256':inputs,
              'pages_html_rapprochees':len(covered), 'pages_html_non_rapprochees':len(uncovered),
              'autres_pages_html':uncovered,
              'rubriques':{k:dict(v) for k,v in sorted(counts.items())},
              'nombre':len(records), 'fiches':records,
              'limites':'Inventaire par identifiant et page attendue, sans comparaison du texte avec les sources originales. Une référence, un rapprochement ou une empreinte ne prouve ni droit de diffusion, ni exactitude, ni exhaustivité. Les champs et pages hors périmètre restent à examiner.'}
    with report.open('x',encoding='utf-8') as out:
        json.dump(result,out,ensure_ascii=False,indent=2); out.write('\n')
    print(json.dumps({k:v for k,v in result.items() if k not in ('fiches','empreintes_entrees_sha256','autres_pages_html')},ensure_ascii=False,indent=2))

def self_test():
    reg={'a':{'u':'https://example.org/ref'}}
    refs=source_refs({'sources':['a','Un guide','https://example.net/doc',{'nom':'Test','url':'https://example.com/doc'},['Dossier','https://example.edu/doc']]},'sources',reg)
    assert [r['type'] for r in refs]==['registre','libelle_non_resolu','url_directe','reference_directe','reference_directe']
    assert [r['domaine'] for r in refs]==['example.org',None,'example.net','example.com','example.edu']
    assert fingerprint({'a':1,'b':2})==fingerprint({'b':2,'a':1})
    assert fingerprint({'a':1})!=fingerprint({'a':2})
    for rows in ([{'id':'x'},{'id':'x'}],[{'id':'../x'}],[{'id':''}]):
        try: index(rows,'id')
        except ValueError: pass
        else: raise AssertionError('Identifiant invalide accepté.')
    with tempfile.TemporaryDirectory() as tmp:
        base=Path(tmp)
        for directory in ('source','app','bundle'):
            (base/directory).mkdir()
        for d in ('source','app','bundle'):
            try: audit(base/'source',base/'app',base/'bundle',base/d/'rapport.json')
            except ValueError: pass
            else: raise AssertionError('Rapport accepté dans les entrées.')
    print('Autotest éditorial réussi : rapprochement, typologie de sources, empreintes, doublons et isolation.')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source-data',type=Path)
    p.add_argument('--app-data',type=Path)
    p.add_argument('--bundle',type=Path)
    p.add_argument('--rapport',type=Path)
    p.add_argument('--self-test',action='store_true')
    a=p.parse_args()
    if a.self_test: self_test()
    elif all((a.source_data,a.app_data,a.bundle,a.rapport)):
        audit(a.source_data,a.app_data,a.bundle,a.rapport)
    else: p.error('Préciser --self-test ou --source-data, --app-data, --bundle et --rapport.')
