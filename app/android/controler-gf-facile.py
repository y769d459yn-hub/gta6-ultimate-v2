#!/usr/bin/env python3
"""Génération web ET audit Android isolés à partir d'une copie Git locale complète.
Ne lance jamais Gradle, cap sync, scripts de publication, npm install, ni GitHub Actions.
"""
import argparse
import json
import os
import subprocess
import tarfile
import tempfile
from pathlib import Path

BRANCH = 'chatgpt/android-gf-facile'
REQUIRED = ['src', 'data', 'scripts', 'vendor', 'tools/traductions', 'package.json',
            'app/ui', 'app/donnees',
            'app/natif.js', 'app/verif-page.js', 'app/sans-commerce.js',
            'app/mesure-appli.js', 'app/vignettes-ui.py', 'app/capacitor.config.json',
            'app/android/preparer-gf-facile.py', 'app/android/audit-gf-facile.py',
            'app/android/audit-provenance-gf.py', 'app/android/audit-editorial-gf.py',
            'app/android/REGISTRE-DROITS-GF.json',
            'app/android/gf-sauvegarde.html', 'app/android/gf-sauvegarde.js',
            'app/android/gf-sauvegarde.test.js',
            'app/android/gf-reperes.html', 'app/android/gf-reperes.js',
            'app/android/gf-reperes.test.js', 'app/android/gf-natif.test.js',
            'app/android/OFL-anton.txt',
            'app/android/OFL-inter.txt',
            'app/android/OFL-intertight.txt',
            'app/android/OFL-jetbrainsmono.txt',
            'app/android/app/src/main/res/drawable/gf_facile_icon.xml']
OPTIONAL = ['app/photos-gtabase']

def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), *args], text=True).strip()

def snapshot(repo, checkout):
    refs = ['refs/heads/' + BRANCH, 'refs/remotes/origin/' + BRANCH]
    commit = None
    for ref in refs:
        try:
            commit = git(repo, 'rev-parse', '--verify', ref + '^{commit}')
            break
        except subprocess.CalledProcessError:
            pass
    if not commit:
        raise ValueError('Branche Android absente de la copie locale : récupérer cette branche, sans fusionner main.')
    # Refus des éléments manquants et des archives incomplètes ; aucune récupération réseau.
    for path in REQUIRED:
        git(repo, 'cat-file', '-e', commit + ':' + path)
    paths = REQUIRED[:]
    for path in OPTIONAL:
        if subprocess.run(['git', '-C', str(repo), 'cat-file', '-e', commit+':'+path],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0:
            paths.append(path)
    with subprocess.Popen(['git','-C',str(repo),'archive','--format=tar',commit,'--',*paths],
                          stdout=subprocess.PIPE) as process:
        with tarfile.open(fileobj=process.stdout, mode='r|') as archive:
            archive.extractall(checkout, filter='data')
        if process.wait():
            raise RuntimeError('Archive Git incomplète.')
    return commit

def run(repo, destination):
    repo = Path(git(repo, 'rev-parse', '--show-toplevel')).resolve()
    destination = destination.resolve()
    if destination.exists() or destination == repo or repo in destination.parents or destination in repo.parents:
        raise ValueError('Choisir un nouveau répertoire extérieur au dépôt.')
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='gf-facile-source-') as tmp:
        checkout=Path(tmp)/'source'
        checkout.mkdir()
        commit=snapshot(repo, checkout)
        print('Instantané Android : '+commit, flush=True)
        # docs/ suivi dans Git peut dater d’une ancienne publication. Reconstituer
        # exclusivement dans l’instantané jetable, jamais dans le dépôt réel.
        # Aucun export admin distant : uniquement des données du commit.
        env = dict(os.environ)
        for key in ('LASTMOD_ETAT', 'LASTMOD_AUJOURDHUI', 'CONTENU_SHA',
                    'CONTENU_ERREUR', 'GLITCHS_VIDE', 'APP_IMAGES'):
            env.pop(key, None)
        env.update(GITHUB_SHA=commit, APP_IMAGES='site')
        subprocess.run(['node','scripts/build.mjs'],cwd=checkout,env=env,check=True)
        if not (checkout/'docs/index.html').is_file():
            raise ValueError('La génération isolée n’a pas produit docs/index.html.')
        # Ne pas utiliser APP_IMAGES=originales : ce mode change les crédits en masse.
        subprocess.run(['node','scripts/app-bundle.mjs'],cwd=checkout,env=env,check=True)
        stage=checkout/'app/android/preparer-gf-facile.py'
        audit=checkout/'app/android/audit-gf-facile.py'
        register=checkout/'app/android/REGISTRE-DROITS-GF.json'
        subprocess.run(['node','--test',str(checkout/'app/android/gf-sauvegarde.test.js'),
                        str(checkout/'app/android/gf-reperes.test.js')],check=True)
        with tempfile.TemporaryDirectory(prefix='.gf-facile-', dir=destination.parent) as out:
            staged=Path(out)/'audit'
            subprocess.run(['python3',str(stage),'--source',str(checkout/'app/www'),
                            '--destination',str(staged),'--registre',str(register)],check=True)
            subprocess.run(['node','--test',str(checkout/'app/android/gf-natif.test.js')],
                            env=dict(env,GF_WWW=str(staged/'www')),check=True)
            subprocess.run(['python3',str(audit),'--bundle',str(staged/'www'),
                            '--registre',str(register),'--rapport',str(staged/'rapport-statique.json')],check=True)
            provenance=checkout/'app/android/audit-provenance-gf.py'
            subprocess.run(['python3',str(provenance),'--self-test'],check=True)
            subprocess.run(['python3',str(provenance),'--source-data',str(checkout/'data'),
                            '--bundle',str(staged/'www'),'--rapport',str(staged/'rapport-provenance.json')],check=True)
            editorial=checkout/'app/android/audit-editorial-gf.py'
            subprocess.run(['python3',str(editorial),'--self-test'],check=True)
            subprocess.run(['python3',str(editorial),'--source-data',str(checkout/'data'),
                            '--app-data',str(checkout/'app/donnees'),'--bundle',str(staged/'www'),
                            '--rapport',str(staged/'rapport-editorial.json')],check=True)
            (staged/'SOURCE.json').write_text(json.dumps({
                'commit':commit,'branche':BRANCH,'distribution_autorisee':False,
                'native_build':False,'publication':False,
                'sources':'Git uniquement, sans export administration distant',
                'limites':'Brouillon hors ligne. Les constats statiques et les preuves de droits exigent une revue humaine.'
            },indent=2,ensure_ascii=False)+'\n')
            if destination.exists():
                raise ValueError('Destination créée pendant le contrôle ; aucun écrasement.')
            staged.rename(destination)
    print('Audit web isolé terminé ; aucune distribution autorisée : '+str(destination))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--repo',type=Path,default=Path(__file__).resolve().parents[2])
    p.add_argument('--destination',type=Path,required=True)
    a=p.parse_args()
    run(a.repo,a.destination)
