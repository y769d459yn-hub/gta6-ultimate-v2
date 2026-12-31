#!/usr/bin/env python3
"""Android GF Facile: audit non destructif et génération des 29 ressources natives.
Aucun build, synchronisation Capacitor, téléchargement ou changement du site/iOS.
"""
import argparse
import hashlib
import json
import re
import struct
import subprocess
import tempfile
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

MEDIA = {'.png','.webp','.jpg','.jpeg','.svg','.ico','.avif','.gif','.woff','.woff2','.ttf','.otf','.mp4','.mov','.mp3','.wav','.ogg','.glb','.gltf','.pdf'}
CODE = {'.html','.htm','.js','.mjs','.css','.json','.xml','.webmanifest'}
MARK = re.compile(r'GTA\s*(?:<[^>]+>\s*)?6\s*(?:<[^>]+>\s*)?Facile|GTA6Facile|fr\.gta6facile\.app',re.I)
REMOTE = re.compile(r'https?://[^\s"\'<>\\)]+',re.I)
CSS = re.compile(r'url\(\s*["\']?([^)"\']+)["\']?\s*\)',re.I)
SAFE_NAME = re.compile(r'app/android/app/src/main/res/(?:(?:drawable-(?:hdpi|mdpi|xhdpi|xxhdpi|xxxhdpi)/splash_logo)|(?:mipmap-(?:ldpi|hdpi|mdpi|xhdpi|xxhdpi|xxxhdpi)/ic_launcher(?:_background|_foreground|_round)?))\.png\Z')

def sha256(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def png_size(p):
    data = p.read_bytes()[:24]
    if data[:8] != b'\x89PNG\r\n\x1a\n' or data[12:16] != b'IHDR':
        raise ValueError(f'PNG non valide : {p}')
    return struct.unpack('>II', data[16:24])

def safe_new(path):
    if path.exists(): raise ValueError('Destination nouvelle obligatoire')
    path.mkdir(parents=True, exist_ok=False)

def generate_native(icon, metadata, destination):
    if png_size(icon)!=(512,512): raise ValueError('Icône originale 512×512 requise')
    entries=json.loads(metadata.read_text())
    if not isinstance(entries,list) or len(entries)!=29: raise ValueError('Attendu : les 29 ressources Android')
    paths=set()
    for e in entries:
        path=e['path']
        if not SAFE_NAME.fullmatch(path) or path in paths or not re.fullmatch('[a-f0-9]{40}',e['sha']):
            raise ValueError('Chemin ressource non autorisé ou doublon : '+path)
        paths.add(path)
        # Dimensions vérifiées sur les vrais PNG du commit source.
        density=path.split('/')[-2].split('-')[-1]
        scale={'ldpi':.75,'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}[density]
        expected=int((120 if '/drawable-' in path else 48)*scale)
        if (e['w'],e['h'])!=(expected,expected): raise ValueError('Dimensions inattendues : '+path)
    safe_new(destination)
    out=[]
    for e in entries:
        f=destination/e['path'];f.parent.mkdir(parents=True,exist_ok=True)
        size=f"{e['w']}x{e['h']}"
        if f.stem.endswith('_background'):
            cmd=['convert','-size',size,'xc:#071E2B','PNG24:'+str(f)]
        elif f.stem.endswith('_foreground'):
            cmd=['convert',str(icon),'-alpha','on','-transparent','#071E2B','-resize',size,'PNG32:'+str(f)]
        elif f.name=='splash_logo.png':
            inner=round(e['w']*.8)
            cmd=['convert',str(icon),'-resize',f'{inner}x{inner}','-gravity','center','-background','#071E2B','-extent',size,'PNG24:'+str(f)]
        else:
            cmd=['convert',str(icon),'-resize',size,'PNG24:'+str(f)]
        subprocess.run(cmd,check=True)
        if png_size(f)!=(e['w'],e['h']): raise AssertionError('Mauvais format : '+str(f))
        out.append({**e,'new_sha256':sha256(f)})
    (destination/'MANIFESTE-NATIF.json').write_text(json.dumps(out,indent=2)+'\n')
    print(f'{len(out)} PNG générés et dimensions contrôlées. Aucun fichier source modifié.')

class Refs(HTMLParser):
    def __init__(self):
        super().__init__();self.refs=[]
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if not v: continue
            if (tag in ('img','source','video','audio','image','track','embed','iframe','object') and k in ('src','poster','href','data','xlink:href')) or (tag=='link' and k=='href' and Path(urlsplit(v).path).suffix.lower() in MEDIA):
                self.refs.append(v)
            if k=='srcset':
                self.refs.extend(s.strip().split()[0] for s in v.split(',') if s.strip())
            if k=='style': self.refs.extend(CSS.findall(v))

def audit_bundle(bundle, register, report, native_manifest=None):
    if not (bundle/'index.html').is_file(): raise ValueError('Vrai dossier app/www requis')
    if report.exists(): raise ValueError('Rapport existant : choisir un autre chemin')
    allowed=json.loads(register.read_text())
    if not isinstance(allowed,dict): raise ValueError('Registre invalide')
    root=bundle.resolve()
    findings=[]
    def issue(kind,path,detail=''):
        findings.append(dict(type=kind,path=path,detail=detail))
    def verified(rel,p):
        e=allowed.get(rel)
        return isinstance(e,dict) and e.get('sha256')==sha256(p) and all(isinstance(e.get(k),str) and e[k].strip() for k in ('source','licence','preuve'))
    file_count=0;media_count=0
    for p in sorted(bundle.rglob('*')):
        rel=p.relative_to(bundle).as_posix()
        if p.is_symlink(): issue('lien_symbolique',rel);continue
        if not p.is_file(): continue
        file_count+=1
        suffix=p.suffix.lower()
        if suffix in MEDIA or suffix not in CODE|{'.txt','.md','.csv','.geojson'}:
            media_count+=1
            if not verified(rel,p):issue('media_non_justifie',rel)
            elif suffix in {'.woff','.woff2','.ttf','.otf'}:
                entry=allowed[rel]
                name=entry.get('notice','')
                expected=entry.get('notice_sha256','')
                if not re.fullmatch(r'OFL-[a-z0-9-]+\.txt',name) or not re.fullmatch(r'[a-f0-9]{64}',expected):
                    issue('notice_police_non_documentee',rel)
                else:
                    notice=bundle/'licenses'/name
                    if not notice.is_file() or notice.is_symlink() or sha256(notice)!=expected:
                        issue('notice_police_manquante_ou_alteree',rel)

        if suffix not in CODE: continue
        try: s=p.read_text(encoding='utf-8')
        except UnicodeError: issue('code_non_utf8',rel);continue
        if MARK.search(s):issue('ancienne_identite_a_revoir',rel)
        if re.search(r'data:(?:image|video|audio)/|<svg\b',s,re.I):issue('media_integre_a_revoir',rel)
        if suffix in ('.js','.mjs','.json'):
            for url in sorted(set(REMOTE.findall(s))):
                # Full list of remote URLs requires review, not only file suffix.
                issue('url_distante_a_revoir',rel,url)
        refs=[]
        if suffix in ('.html','.htm'):
            parser=Refs()
            try: parser.feed(s);refs.extend(parser.refs)
            except ValueError:issue('html_non_parse',rel)
        if suffix in ('.html','.htm','.css'):refs.extend(CSS.findall(s))
        for value in sorted(set(refs)):
            try: u=urlsplit(value.strip())
            except ValueError:issue('reference_invalide',rel,value);continue
            if value.startswith('//') or u.scheme not in ('','file'):
                issue('media_distant_ou_integre',rel,value);continue
            if u.scheme=='file':issue('reference_file',rel,value);continue
            if not u.path:continue
            target=(root/unquote(u.path).lstrip('/') if u.path.startswith('/') else p.parent/unquote(u.path)).resolve()
            if target!=root and root not in target.parents:issue('reference_hors_bundle',rel,value)
            elif not target.is_file():issue('media_manquant',rel,value)
    result={'distribution_autorisee':False,'fichiers':file_count,'medias_et_binaires':media_count,'constats':findings,'limites':['Contrôle statique ; les références calculées à l’exécution, les droits des textes/données, l’authentification, les dépendances, les images incorporées et les flux distants nécessitent une revue supplémentaire.','Aucune conclusion juridique ni validation de Google Play.','Un résultat sans constat ne lève jamais le blocage Gradle.']}
    report.parent.mkdir(parents=True,exist_ok=True)
    report.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(f'{file_count} fichiers, {media_count} médias/binaires, {len(findings)} constats ; diffusion bloquée.')
    return result

def self_test():
    with tempfile.TemporaryDirectory() as tmp:
        d=Path(tmp);b=d/'www';b.mkdir()
        (b/'index.html').write_text('<html><head><style>.x{background:url(missing.webp)}</style></head><body>GTA 6 Facile<img src="unknown.png"><img src="https://example.test/x"><img src="../out.png"></body></html>')
        (b/'unknown.png').write_bytes(b'unknown')
        (b/'known.png').write_bytes(b'known')
        (b/'x.js').write_text('const url="https://example.test/dynamic";')
        r=d/'rights.json';r.write_text(json.dumps({'known.png':{'sha256':sha256(b/'known.png'),'source':'fixture','licence':'fixture','preuve':'fixture'}}))
        before={p.name:sha256(p) for p in b.iterdir()}
        a=audit_bundle(b,r,d/'report.json')
        assert not a['distribution_autorisee']
        types={x['type'] for x in a['constats']}
        assert {'media_non_justifie','ancienne_identite_a_revoir','media_distant_ou_integre','media_manquant','reference_hors_bundle','url_distante_a_revoir'}<=types
        assert not any(x['path']=='known.png' for x in a['constats'])
        assert before=={p.name:sha256(p) for p in b.iterdir()}
        print('Autotest OK : 6 familles de constats, registre exact et source intacte.')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--self-test',action='store_true')
    p.add_argument('--bundle',type=Path);p.add_argument('--registre',type=Path);p.add_argument('--rapport',type=Path)
    p.add_argument('--icone',type=Path);p.add_argument('--metadata-native',type=Path);p.add_argument('--destination-native',type=Path)
    a=p.parse_args()
    if a.self_test:self_test()
    elif a.bundle and a.registre and a.rapport:audit_bundle(a.bundle,a.registre,a.rapport)
    elif a.icone and a.metadata_native and a.destination_native:generate_native(a.icone,a.metadata_native,a.destination_native)
    else:p.error('Choisir --self-test, audit bundle ou génération native.')
