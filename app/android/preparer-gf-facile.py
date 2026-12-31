#!/usr/bin/env python3
"""Android GF Facile: isolated, non-distributable audit staging. No Gradle/Capacitor calls."""
import argparse, hashlib, json, os, re, shutil, tempfile, subprocess
from pathlib import Path
from xml.etree import ElementTree as ET

TEXT = {'.html', '.htm', '.js', '.mjs', '.css', '.json', '.txt', '.md', '.xml', '.csv', '.webmanifest', '.geojson'}
IMAGES = {'.png', '.webp', '.jpg', '.jpeg', '.svg', '.ico', '.avif', '.gif'}
MARK = re.compile(r'(?<![\w@/])GTA\s+6\s+Facile(?![\w./@])', re.I)
LOGO = re.compile(r'^(logo(?:[-_].*)?|favicon(?:[-_].*)?|apple-touch-icon(?:[-_].*)?|icon-(?:192|512|maskable-512))$', re.I)
# Contrôle hors ligne uniquement. Ce CSP ne constitue pas un bac à sable natif.
POLICY = ("default-src 'self'; connect-src 'self'; img-src 'self'; media-src 'self'; "
          "font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; "
          "object-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none';")
NOTICE = '<meta http-equiv="Content-Security-Policy" content="' + POLICY + '">'
NS = '{http://schemas.android.com/apk/res/android}'

def sha(v): return hashlib.sha256(v).hexdigest()
def write(p, data):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(data)
def dump(p, data): write(p, (json.dumps(data, ensure_ascii=False, indent=2)+'\n').encode())
def original_svg(vector):
    root = ET.parse(vector).getroot()
    paths = ''.join('<path fill="'+p.attrib[NS+'fillColor']+'" d="'+p.attrib[NS+'pathData']+'"/>' for p in root.findall('path'))
    return '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 108 108">'+paths+'</svg>'

def artwork(vector, out):
    out.mkdir(parents=True, exist_ok=True)
    svg = original_svg(vector)
    (out/'icone.svg').write_text(svg, encoding='utf-8')
    drawing = "scale 4.7407407407,4.7407407407 " + " ".join("fill " + p.attrib[NS+'fillColor'] + " path '" + p.attrib[NS+'pathData'] + "'" for p in ET.parse(vector).getroot().findall('path'))
    subprocess.run(['convert','-size','512x512','xc:#071E2B','-draw',drawing,'PNG24:'+str(out/'icone-play.png')],check=True)
    subprocess.run(['convert','-size','1024x500','xc:#071E2B','(',str(out/'icone-play.png'),'-resize','300x300',')','-gravity','West','-geometry','+38+0','-composite','-gravity','NorthWest','-font','DejaVu-Sans-Bold','-fill','#F7FAFC','-pointsize','65','-annotate','+365+147','GF Facile','-font','DejaVu-Sans','-pointsize','29','-fill','#35E0C6','-annotate','+369+222','Guides • Progression','-pointsize','22','-fill','#F7FAFC','-annotate','+369+276','Guide communautaire indépendant','PNG24:'+str(out/'banniere-play.png')],check=True)
    return svg

def filtrer_references_dynamiques(www):
    """Références consommées par ui.js/carte.js : activer les replis natifs
    sans images et conserver toutes les entrées, identifiants et progressions.
    Les chemins retirés restent documentés dans le rapport d'audit."""
    constats = []
    root = www.resolve()
    def present(path):
        if not isinstance(path, str) or not path or path.startswith(('/', '//')) or ':' in path:
            return False
        target = (root/path).resolve()
        return root in target.parents and target.is_file()
    def retirer(obj, champ, ident, chemins):
        if obj.get(champ) and not all(present(p) for p in chemins):
            constats.append({'id':ident,'champ':champ,'chemins':chemins})
            obj.pop(champ, None)
    fichier = www/'data/ui-donnees.json'
    if fichier.is_file():
        d = json.loads(fichier.read_text(encoding='utf-8'))
        for v in d.get('vehicules', []):
            i = 'vehicule:'+v['s']
            retirer(v,'pg',i,['assets/pg/v/'+v['s']+'.webp'])
            retirer(v,'ip',i,[v.get('ip')])
            if v.get('im'):
                im=v['im']
                retirer(v,'im',i,['catalogue/'+im, ('catalogue/' if v.get('nm') else 'catalogue-mini/')+im])
            if not (v.get('pg') or v.get('ip') or v.get('im')):
                # Pas de badge « visuel représentatif » sans visuel.
                v.pop('vr',None)
        for w in d.get('armes', []):
            if w.get('ph'):
                ph = 'assets/pg/a/'+w['id']+'.webp' if w['ph']==1 else w['ph']
                retirer(w,'ph','arme:'+w['id'],[ph])
            for n,x in enumerate(w.get('un', [])):
                retirer(x,'ph','variante:'+w['id']+':'+str(x.get('id') or n),[x.get('ph')])
        for g in (d.get('garages') or {}).get('liste', []):
            for ph in g.get('ph', [])[:]:
                if not present(ph.get('u')):
                    constats.append({'id':'garage:'+g['id'],'champ':'ph','chemins':[ph.get('u'),ph.get('m')]})
                    g['ph'].remove(ph)
                else:
                    retirer(ph,'m','garage:'+g['id'],[ph.get('m')])
        dump(fichier,d)
    fichier = www/'data/carte.json'
    if fichier.is_file():
        d = json.loads(fichier.read_text(encoding='utf-8'))
        for f in d.get('features', []):
            p = f['properties']; i='repere:'+p['id']
            retirer(p,'img',i,[p.get('img')])
            retirer(p,'th',i,[p.get('th')])
            if p.get('imgS'):
                chemins=[x.strip().split()[0] for x in p['imgS'].split(',') if x.strip()]
                retirer(p,'imgS',i,chemins)
        dump(fichier,d)
    return constats

def stage(source, destination, vector, config, allow):
    source, destination = source.resolve(), destination.resolve()
    if not (source/'index.html').is_file(): raise ValueError('source doit être un app/www existant')
    if destination.exists() or source == destination or source in destination.parents or destination in source.parents:
        raise ValueError('destination séparée, nouvelle et vide obligatoire')
    if any(p.is_symlink() for p in source.rglob('*')): raise ValueError('liens symboliques interdits')
    allowed = json.loads(allow.read_text()) if allow else {}
    if not isinstance(allowed, dict): raise ValueError('registre de droits invalide')
    for key, entry in allowed.items():
        if not isinstance(entry, dict) or not re.fullmatch('[a-f0-9]{64}', entry.get('sha256','')) or not all(isinstance(entry.get(k),str) and entry[k].strip() for k in ('source','licence','preuve')):
            raise ValueError('preuve de droits incomplète : '+key)
    destination.parent.mkdir(parents=True, exist_ok=True)
    temp = Path(tempfile.mkdtemp(prefix='.gf-audit-', dir=destination.parent))
    report = {'distribution_autorisee':False, 'media_ecartes':[], 'media_autorises_par_registre':[], 'logos_remplaces':[], 'revue_manuelle':[], 'avertissements':['Le registre ne prouve pas à lui seul les droits ; vérification humaine obligatoire.','Les cartes, polices, illustrations et autres médias non autorisés restent absents.','Textes, données, images intégrées au code, attributions, fonctionnalités, authentification et captures : audit manuel obligatoire.']}
    try:
        svg = artwork(vector, temp/'store')
        www = temp/'www'
        for f in sorted(source.rglob('*')):
            if not f.is_file(): continue
            rel = f.relative_to(source).as_posix()
            ext = f.suffix.lower()
            dest = www/rel
            raw = f.read_bytes()
            if ext in IMAGES and LOGO.fullmatch(f.stem):
                dest.parent.mkdir(parents=True,exist_ok=True)
                if ext == '.svg': write(dest,svg.encode())
                else:
                    taille=192 if f.stem.lower()=='icon-192' else 512 if f.stem.lower() in ('icon-512','icon-maskable-512') else None
                    cmd=['convert',str(temp/'store'/'icone-play.png')]
                    if taille: cmd+=['-resize',f'{taille}x{taille}']
                    subprocess.run(cmd+[str(dest)],check=True)
                report['logos_remplaces'].append(rel)
            elif ext in TEXT:
                t = raw.decode('utf-8')
                t = t.replace('GTA <i>6</i> Facile','GF <i>Facile</i>')
                t = MARK.sub('GF Facile',t)
                if rel == 'assets/natif.js':
                    old = "const SCHEMA = 'fr.gta6facile.app';"
                    if t.count(old)!=1 or t.count('const CT = P.Contenu, PREF = P.Preferences;')!=1:
                        raise ValueError('natif.js a changé : vérifier avant adaptation')
                    t = t.replace(old,"const SCHEMA = 'fr.gffacile.app';").replace('const CT = P.Contenu, PREF = P.Preferences;','const CT = null, PREF = P.Preferences;')
                    t += '\n;delete window.natifContenu;\n'
                if ext in ('.html','.htm'):
                    # Injection en début de head, avant tout script du site.
                    t,n = re.subn(r'<head(?:\s[^>]*)?>',lambda m:m.group(0)+NOTICE,t,count=1,flags=re.I)
                    if n!=1: raise ValueError('head absent : '+rel)
                if re.search(r'data:image/|data:video/|data:audio/|GTA6Facile|GTA\s*<[^>]+>\s*6|fr\.gta6facile\.app|<svg\b|https?://[^\s"\']+\.(?:png|webp|jpg|jpeg|svg)',t,re.I):
                    report['revue_manuelle'].append(rel)
                write(dest,t.encode())
            else:
                h = sha(raw)
                entry = allowed.get(rel)
                if entry and entry['sha256']==h:
                    write(dest,raw); report['media_autorises_par_registre'].append(rel)
                else:
                    report['media_ecartes'].append({'path':rel,'sha256':h,'octets':len(raw)})
        # L'interface charge les vignettes par les manifestes ci-dessous. Ne pas
        # annoncer un média exclu. Ne pas toucher aux données de progression.
        for rel, dossier in [('assets/illu.json','assets/illu'),('assets/vg.json','assets/vg')]:
            f=www/rel
            if f.is_file():
                liste=json.loads(f.read_text(encoding='utf-8'))
                if not isinstance(liste,list) or not all(isinstance(n,str) and re.fullmatch(r'[a-z0-9-]+',n) for n in liste):
                    raise ValueError('liste de médias inattendue : '+rel)
                dump(f,[n for n in liste if (www/dossier/(n+'.webp')).is_file()])
        report['references_dynamiques_retirees'] = filtrer_references_dynamiques(www)
        if not (www/'assets/natif.js').is_file(): raise ValueError('assets/natif.js absent')
        cfg=json.loads(config.read_text())
        cfg.update(appId='fr.gffacile.app',appName='GF Facile',webDir='www')
        cfg.pop('ios',None)
        # Interdire la configuration d'un serveur distant dans ce brouillon.
        cfg.pop('server',None)
        cfg.setdefault('android',{})['allowMixedContent']=False
        cfg['android']['backgroundColor']='#071E2B'
        cfg['backgroundColor']='#071E2B'
        cfg.setdefault('plugins',{}).setdefault('SplashScreen',{})['backgroundColor']='#071E2B'
        cfg['plugins'].setdefault('StatusBar',{})['backgroundColor']='#071E2B'
        dump(temp/'capacitor.config.json',cfg)
        dump(temp/'audit.json',report)
        temp.rename(destination)
    except BaseException:
        shutil.rmtree(temp,ignore_errors=True)
        raise
    print(json.dumps({k:len(v) if isinstance(v,list) else v for k,v in report.items()},ensure_ascii=False))

def self_test(vector):
    with tempfile.TemporaryDirectory() as td:
        r=Path(td); s=r/'source'; s.mkdir()
        write(s/'index.html',b'<html><head><title>GTA 6 Facile</title></head><body>GTA <i>6</i> Facile <a href="https://gta6facile.fr">site</a></body></html>')
        write(s/'assets/natif.js',b"const SCHEMA = 'fr.gta6facile.app';\nconst CT = P.Contenu, PREF = P.Preferences;")
        write(s/'assets/logo-gf.webp',b'old mark'); write(s/'map/tile.png',b'unknown image')
        write(s/'licensed.png',b'fixture'); write(s/'bad.mp4',b'unknown')
        write(s/'assets/icon-192.png',b'old icon')
        dump(s/'assets/illu.json',['unverified'])
        write(s/'assets/illu/unverified.webp',b'unknown image')
        dump(s/'assets/vg.json',['unverified'])
        dump(s/'data/ui-donnees.json',{'vehicules':[{'s':'v','im':'absent.webp','vr':True,'n':'V'}],'armes':[{'id':'a','ph':'missing.webp','un':[{'id':'b','ph':'licensed.png'}]}],'garages':{'liste':[{'id':'g','ph':[{'u':'unknown.webp'}]}]}})
        dump(s/'data/carte.json',{'features':[{'properties':{'id':'r','img':'absent.webp','th':'unknown.webp','ph':1,'imgS':'missing.webp 480w'}}]})
        cfg=r/'config.json'; dump(cfg,{'appId':'old','ios':{},'server':{'url':'https://example.test'}})
        reg=r/'rights.json'; dump(reg,{'licensed.png':{'sha256':sha(b'fixture'),'source':'test','licence':'test','preuve':'fixture'}})
        before={str(p):sha(p.read_bytes()) for p in s.rglob('*') if p.is_file()}
        o=r/'output'; stage(s,o,vector,cfg,reg)
        assert before=={str(p):sha(p.read_bytes()) for p in s.rglob('*') if p.is_file()}
        assert not (o/'www/map/tile.png').exists() and not (o/'www/bad.mp4').exists()
        assert (o/'www/licensed.png').read_bytes()==b'fixture'
        assert (o/'www/assets/logo-gf.webp').read_bytes()!=b'old mark'
        assert 'GF Facile' in (o/'www/index.html').read_text() and 'https://gta6facile.fr' in (o/'www/index.html').read_text()
        assert POLICY in (o/'www/index.html').read_text()
        assert "connect-src 'self'" in POLICY and "form-action 'none'" in POLICY
        assert 'server' not in json.loads((o/'capacitor.config.json').read_text())
        assert (o/'www/assets/icon-192.png').read_bytes()!=b'old icon'
        assert json.loads((o/'www/assets/illu.json').read_text())==[]
        assert json.loads((o/'www/assets/vg.json').read_text())==[]
        assert 'fr.gffacile.app' in (o/'www/assets/natif.js').read_text()
        assert 'const CT = null' in (o/'www/assets/natif.js').read_text()
        d=json.loads((o/'www/data/ui-donnees.json').read_text())
        assert d['vehicules']==[{'s':'v','n':'V'}]
        assert d['armes']==[{'id':'a','un':[{'id':'b','ph':'licensed.png'}]}]
        assert d['garages']['liste']==[{'id':'g','ph':[]}]
        assert json.loads((o/'www/data/carte.json').read_text())['features']==[{'properties':{'id':'r','ph':1}}]
        assert json.loads((o/'audit.json').read_text())['distribution_autorisee'] is False
        for rejected in (s/'nested',o):
            try: stage(s,rejected,vector,cfg,reg)
            except ValueError: pass
            else: raise AssertionError('unsafe destination accepted')
        print('Autotest OK — source intacte, média inconnu exclu, logo/identité remplacés, diffusion bloquée.')

if __name__=='__main__':
    base=Path(__file__).resolve().parent
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path)
    parser.add_argument('--destination',type=Path)
    parser.add_argument('--registre',type=Path)
    parser.add_argument('--vector',type=Path,default=base/'app/src/main/res/drawable/gf_facile_icon.xml')
    parser.add_argument('--config',type=Path,default=base.parent/'capacitor.config.json')
    parser.add_argument('--self-test',action='store_true')
    parser.add_argument('--visuels',type=Path)
    args=parser.parse_args()
    if args.self_test: self_test(args.vector)
    elif args.visuels:
        if args.visuels.exists(): raise ValueError('Choisir un nouveau dossier')
        artwork(args.vector,args.visuels)
    elif args.source and args.destination: stage(args.source,args.destination,args.vector,args.config,args.registre)
    else: parser.error('source et destination, --self-test ou --visuels requis')
