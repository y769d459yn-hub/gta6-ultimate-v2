#!/usr/bin/env python3
"""Prépare un prototype web autonome de GF Facile, sans contenu tiers ni build natif.
Ne lit ni n'exporte les anciennes données ni le site. Ne synchronise jamais Capacitor.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import tempfile

FILES = {'gf-carnet.html':'index.html','gf-carnet.css':'gf-carnet.css','gf-carnet.js':'gf-carnet.js'}

def prepare(source, destination):
    source=source.resolve()
    destination=destination.resolve()
    if destination.exists() or destination in source.parents or destination == source or source in destination.parents:
        raise ValueError('Choisir un nouveau répertoire extérieur aux sources.')
    # Ne jamais écrire dans une copie Git, y compris via un worktree.
    if any((p/'.git').exists() for p in (destination,*destination.parents)):
        raise ValueError('La destination doit être hors de tout dépôt Git.')
    for name in FILES:
        if not (source/name).is_file() or (source/name).is_symlink():
            raise ValueError('Source manquante ou lien symbolique : '+name)
    html=(source/'gf-carnet.html').read_text(encoding='utf-8')
    for required in ('Content-Security-Policy',"default-src 'none'", "connect-src 'none'", "form-action 'none'",'gf-carnet.js','gf-carnet.css'):
        if required not in html:
            raise ValueError('Protection ou ressource attendue absente : '+required)
    destination.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='.gf-carnet-',dir=destination.parent) as tmp:
        stage=Path(tmp)/'prototype'
        www=stage/'www';www.mkdir(parents=True)
        manifest={}
        for original,name in FILES.items():
            target=www/name
            shutil.copyfile(source/original,target)
            manifest[name]=hashlib.sha256(target.read_bytes()).hexdigest()
        (stage/'SOURCE.json').write_text(json.dumps({
            'type':'prototype-web-independant','distribution_autorisee':False,
            'native_build':False,'publication':False,'contenus_precharges':False,
            'reseau':'aucun service distant','fichiers_www_sha256':manifest,
            'limites':'Données personnelles locales et volontaires. Grille personnelle sans carte géographique ni catalogue, contenu de jeu, migration, compte ou test natif.'
        },ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        if destination.exists():
            raise ValueError('Destination créée pendant la préparation ; rien n’a été écrasé.')
        stage.rename(destination)
    print('Prototype autonome préparé, non distribuable : '+str(destination))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--destination',type=Path,required=True)
    a=p.parse_args()
    prepare(Path(__file__).parent,a.destination)
