#!/usr/bin/env python3
"""Android GF Facile: isolated, non-distributable audit staging. No Gradle/Capacitor calls."""
import argparse, hashlib, json, os, re, shutil, tempfile, subprocess
from pathlib import Path
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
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

# L'analyse porte sur la copie d'audit uniquement ; les liens éditoriaux
# et les crédits d'origine ne sont pas modifiés par ce nettoyage.
CSS_URL = re.compile(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^()\s]+))\s*\)""", re.I)
FONT_FACE = re.compile(r'@font-face\s*\{[^{}]*\}', re.I)
MEDIA_TAGS = {'img','source','video','audio','image','track','embed','iframe','object'}

def nettoyer_references_statiques(www):
    root = www.resolve()
    constats = []
    placeholder = root/'assets/gf-visuel-indisponible.png'
    placeholder.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['convert','-size','640x360','xc:#102636','-gravity','center','-font','DejaVu-Sans','-fill','#b5c6cf','-pointsize','27','-annotate','+0+0','Visuel indisponible','PNG24:'+str(placeholder)],check=True)
    def present(path, page):
        if not path or path.startswith('#'): return True
        try: u=urlsplit(path.strip())
        except ValueError: return False
        if u.scheme or u.netloc or path.startswith('//'): return False
        q=(root/unquote(u.path).lstrip('/') if u.path.startswith('/') else page.parent/unquote(u.path)).resolve()
        return root in q.parents and q.is_file()
    def note(page, field, value):
        constats.append({'page':page.relative_to(root).as_posix(),'champ':field,'reference':value})
    def css(t,page):
        def font(m):
            urls=[next(x for x in u.groups() if x is not None) for u in CSS_URL.finditer(m.group())]
            if any(not present(x,page) for x in urls):
                for x in urls:
                    if not present(x,page): note(page,'font-face',x)
                return ''
            return m.group()
        t=FONT_FACE.sub(font,t)
        def url(m):
            v=next(x for x in m.groups() if x is not None)
            if present(v,page): return m.group()
            note(page,'css-url',v)
            return 'none'
        return CSS_URL.sub(url,t)
    class Cleaner(HTMLParser):
        def __init__(self,src,page):
            super().__init__(convert_charrefs=False)
            self.src=src;self.page=page;self.changes=[]; self.offsets=[0]
            self.offsets.extend(m.end() for m in re.finditer(r'\n',src))
            self.in_style=False
        def pos(self):
            line,col=self.getpos(); return self.offsets[line-1]+col
        def handle_starttag(self,tag,attrs):
            raw=self.get_starttag_text()
            if tag=='style': self.in_style=True
            a=dict(attrs); changed=False; skip=False
            for key,v in attrs:
                if not v: continue
                if key=='style':
                    new=css(v,self.page)
                    if new!=v: a[key]=new;changed=True
                elif key=='srcset' and tag in ('img','source'):
                    # Les listes avec data: ne sont pas des médias autorisés.
                    vals=[] if 'data:' in v.lower() else [x.strip() for x in v.split(',') if x.strip()]
                    good=[x for x in vals if present(x.split()[0],self.page)]
                    if not vals or len(good)!=len(vals):
                        note(self.page,key,v);changed=True
                        if good: a[key]=', '.join(good)
                        else: a.pop(key,None)
                elif (tag in MEDIA_TAGS and key in ('src','poster','href','data','xlink:href','data-src')) or (tag=='link' and key=='href' and (a.get('as') in ('font','image','video','audio') or Path(urlsplit(v).path).suffix.lower() in IMAGES|{'.woff','.woff2','.ttf','.otf'})):
                    if present(v,self.page): continue
                    note(self.page,key,v);changed=True
                    if tag=='img' and key=='src':
                        a[key]=os.path.relpath(placeholder,self.page.parent).replace(os.sep,'/')
                        a['alt']='Visuel indisponible' + (' — '+a['alt'] if a.get('alt') else '')
                    elif tag=='link' or tag=='source': skip=True
                    else: a.pop(key,None)
            if changed:
                out='' if skip else '<'+tag+''.join(' '+k+('="'+escape(v,quote=True)+'"' if v is not None else '') for k,v in a.items())+(' />' if raw.endswith('/>') else '>')
                self.changes.append((self.pos(),self.pos()+len(raw),out))
        handle_startendtag=handle_starttag
        def handle_endtag(self,tag):
            if tag=='style':self.in_style=False
        def handle_data(self,data):
            if self.in_style:
                new=css(data,self.page)
                if new!=data:self.changes.append((self.pos(),self.pos()+len(data),new))
        def result(self):
            t=self.src
            for a,b,v in reversed(self.changes): t=t[:a]+v+t[b:]
            return t
    for p in sorted(root.rglob('*')):
        if not p.is_file(): continue
        if p.suffix.lower() not in ('.html','.htm','.css'): continue
        t=p.read_text(encoding='utf-8')
        if p.suffix.lower()=='.css': new=css(t,p)
        else:
            parser=Cleaner(t,p);parser.feed(t);parser.close();new=parser.result()
        if new!=t: write(p,new.encode())
    return constats

def neutraliser_promotion_site(www):
    """Retirer uniquement la promotion sociale de l'ancienne identité et
    le marqueur de statistiques ; préserver les liens de sources et crédits."""
    constats=[]
    class Cleaner(HTMLParser):
        def __init__(self,t):
            super().__init__(convert_charrefs=False)
            self.t=t; self.offsets=[0]+[m.end() for m in re.finditer(r'\n',t)]
            self.changes=[]; self.capture=None
        def pos(self):
            line,col=self.getpos(); return self.offsets[line-1]+col
        def handle_starttag(self,tag,attrs):
            a=dict(attrs)
            if self.capture:
                if tag==self.capture[0]: self.capture[2]+=1
                return
            classes=set(a.get('class','').split())
            evt=a.get('data-evt','')
            if (tag=='div' and 'drawer-social' in classes) or (tag=='div' and 'foot-social' in classes) or (tag=='a' and evt in {'reseau/instagram-entete','reseau/facebook-entete','reseau/instagram-menu','reseau/facebook-menu','reseau/instagram-pied','reseau/facebook-pied'}):
                self.capture=[tag,self.pos(),1]
            elif tag=='script' and a.get('data-gc')=='gta6facile' and a.get('src','').endswith('/mesure.js'):
                raw=self.get_starttag_text()
                new,n=re.subn(r'\sdata-gc=["\']gta6facile["\']','',raw)
                if n!=1: raise ValueError('Marqueur statistiques inattendu')
                self.changes.append((self.pos(),self.pos()+len(raw),new))
        def handle_endtag(self,tag):
            if self.capture and tag==self.capture[0]:
                self.capture[2]-=1
                if self.capture[2]==0:
                    end=self.t.index('>',self.pos())+1
                    self.changes.append((self.capture[1],end,''))
                    self.capture=None
        def result(self):
            if self.capture: raise ValueError('Bloc social non fermé')
            t=self.t
            for a,b,v in reversed(self.changes): t=t[:a]+v+t[b:]
            return t
    for p in sorted(www.rglob('*.html')):
        t=p.read_text(encoding='utf-8')
        if 'data-evt="reseau/' not in t and 'data-gc="gta6facile"' not in t: continue
        parser=Cleaner(t); parser.feed(t); parser.close()
        new=parser.result()
        if new!=t:
            write(p,new.encode())
            constats.append({'page':p.relative_to(www).as_posix(),'blocs_ou_marqueurs':len(parser.changes)})
    return constats

def restreindre_fonctions_brouillon(www):
    constats=[]
    if (www/'carte/index.html').is_file():
        base=Path(__file__).resolve().parent
        page=(base/'gf-reperes.html').read_text(encoding='utf-8')
        if page.count('<!--GF_CSP-->') != 1: raise ValueError('CSP repères absent')
        write(www/'carte/index.html',page.replace('<!--GF_CSP-->',NOTICE).encode())
        write(www/'assets/gf-reperes.js',(base/'gf-reperes.js').read_bytes())
        constats.extend(['carte/index.html','assets/gf-reperes.js'])
    if (www/'compte/index.html').is_file():
        base=Path(__file__).resolve().parent
        page=(base/'gf-sauvegarde.html').read_text(encoding='utf-8')
        if page.count('<!--GF_CSP-->') != 1: raise ValueError('CSP sauvegarde absent')
        write(www/'compte/index.html',page.replace('<!--GF_CSP-->',NOTICE).encode())
        write(www/'assets/gf-sauvegarde.js',(base/'gf-sauvegarde.js').read_bytes())
        constats.extend(['compte/index.html','assets/gf-sauvegarde.js'])
    for path in ('assets/compte.js','assets/mesure.js'):
        p=www/path
        if p.is_file():
            write(p,b'/* Service externe desactive dans le brouillon Android. */\n' + (b'window.LG_COMPTE = Promise.resolve(null);\n' if path.endswith('compte.js') else b''))
            constats.append(path)
    p=www/'assets/ui.js'
    if p.is_file():
        t=p.read_text()
        def replace(old,new):
            nonlocal t
            if t.count(old)!=1: raise ValueError('Interface modifiee : revoir '+old[:70])
            t=t.replace(old,new)
        replace('<a class="xmap" href="carte/index.html">${illu(\'carte-reelle\', \'assets/carte-apercu.webp\', \'map\')}<span class="xmap-t"><b>Carte<br>interactive</b><small>${fr(T.reperes)} repères</small><span class="xbtn">Explorer${ic(\'ext\')}</span></span><small class="xmap-cr">Carte : GTADB, CC BY 4.0</small></a>','<a class="card hero" href="carte/index.html"><span class="pi">${ic(\'map\')}</span><span><b>Repères hors ligne</b><small class="mu">Recherche et progression · sans carte</small></span>${ic(\'chev\')}</a>')
        replace("['map', 'Carte interactive', `${fr(D.totaux.reperes)} repères`, 'carte/index.html']","['map', 'Repères hors ligne', 'Liste, recherche et progression', 'carte/index.html']")
        replace("['carte/index.html', 'Carte', 'map']", "['carte/index.html', 'Repères', 'map']")
        replace('Collections sur la carte','Liste des collections')
        replace('l’épingle ouvre l’emplacement sur la carte','l’épingle ouvre le repère dans la liste')
        replace('Localiser les ${fr(c.ids.length - k)} manquantes','Voir les ${fr(c.ids.length - k)} manquantes')
        replace('Localiser les manquants','Voir les manquants')
        replace('Rangement noté à la main, synchronisé avec ton compte : l’appli ne lit pas ta partie.','Rangement noté à la main sur cet appareil : l’appli ne lit pas ta partie.')
        replace("Compte et synchronisation', 'Connexion, sauvegarde, suppression du compte","Sauvegarde locale', 'Exporter ou restaurer")
        replace('Taille, version, mises à jour','Fonctionnalités disponibles dans ce brouillon')
        replace("Gérer mes repères trouvés', 'Réinitialiser tout ou une catégorie, restaurer","Repères hors ligne', 'Liste sans fond de carte")
        replace("${lien('star', 'Instagram', '@gta6facile', 'https://www.instagram.com/gta6facile/', '#ff2d87', 1)}",'')
        replace('<a class="card hero acct" href="compte/index.html"><span class="pi" style="--k:${co ? \'#3ddc84\' : \'#ff2d87\'}">${ic(\'user\')}</span><div style="flex:1;min-width:0"><b>${co ? \'Compte connecté\' : \'Sauvegarde ta progression\'}</b><div class="sub" style="margin-top:2px">${co ? \'Synchronisation active sur cet appareil\' : \'Connecte-toi pour la retrouver partout\'}</div></div>${ic(\'chev\')}</a>','<a class="card hero acct" href="compte/index.html"><span class="pi">${ic(\'user\')}</span><span><b>Sauvegarde locale</b><small class="mu">Exporter ou restaurer</small></span>${ic(\'chev\')}</a>')
        replace('<a class="card prf" href="compte/index.html"><span class="pi">${ic(\'user\')}</span><span style="flex:1;min-width:0"><b>${co ? \'Compte connecté\' : \'Mode invité\'}</b><small>${co ? \'Progression synchronisée\' : \'Progression gardée sur cet appareil · Se connecter\'}</small></span>${ic(\'chev\')}</a>','<a class="card prf" href="compte/index.html"><span class="pi">${ic(\'user\')}</span><span><b>Sauvegarde locale</b><small>Exporter ou restaurer</small></span>${ic(\'chev\')}</a>')
        replace('<button class="card li" data-pstats aria-pressed="${st}" style="--k:#19e3e3;text-align:left"><span class="pi">${ic(\'star\')}</span><span><b>Statistiques anonymes</b><small class="mu">${st ? \'Activées : une ouverture par jour au plus, sans identifiant\' : \'Désactivées (par défaut) : rien n’est envoyé\'}</small></span><span class="sw${st ? \' on\' : \'\'}"><i></i></span></button>','<div class="card li"><span class="pi">${ic(\'star\')}</span><span><b>Statistiques désactivées</b><small class="mu">Aucun envoi dans ce brouillon</small></span></div>')
        replace('<a class="xbv-l" href="compte/index.html" data-bco>Se connecter</a>','<a class="xbv-l" href="compte/index.html" data-bco>Sauvegarde locale</a>')
        a=t.index('  async function horsLigneHtml() {')
        b=t.index('  function brancherHorsLigne() {',a)
        t=t[:a]+"  async function horsLigneHtml() { return `${tete('Contenu local', 'Brouillon Android', '#/profil')}<p class=\"sub\" style=\"padding:12px var(--g)\">Les mises à jour distantes sont désactivées. Certains médias et le fond de carte sont indisponibles pendant la vérification des droits. La liste de repères reste accessible.</p>`; }\n"+t[b:]
        a=t.index('  function brancherHorsLigne() {')
        b=t.index('  function parametresHtml()',a)
        t=t[:a]+t[b:]
        for prefix in ("    if (ecran === 'horsligne') brancherHorsLigne();", "      const bs = $('[data-pstats]');", "    let st = false; try { st = localStorage.getItem('lg:stats-appli')"):
            t,n=re.subn(r'^'+re.escape(prefix)+r'.*\n','',t,flags=re.M)
            if n!=1: raise ValueError('Gestionnaire inactif inattendu : '+prefix)
        if 'natifContenu' in t: raise ValueError('Contrôle distant résiduel dans ui.js')
        write(p,t.encode())
        constats.append('assets/ui.js')
    return constats

FONT_EXT = {'.woff', '.woff2', '.ttf', '.otf'}

def joindre_notices_polices(www, allowed, registry_dir, retained):
    """Les polices conservées exigent une notice complète, contrôlée et embarquée."""
    notices = []
    for rel in retained:
        if Path(rel).suffix.lower() not in FONT_EXT:
            continue
        entry = allowed[rel]
        name = entry.get('notice', '')
        expected = entry.get('notice_sha256', '')
        if not re.fullmatch(r'OFL-[a-z0-9-]+\.txt', name) or not re.fullmatch(r'[a-f0-9]{64}', expected):
            raise ValueError('Notice de police non documentée : '+rel)
        path = registry_dir/name
        if not path.is_file() or path.is_symlink() or sha(path.read_bytes()) != expected:
            raise ValueError('Notice de police manquante ou altérée : '+rel)
        raw = path.read_bytes()
        if b'SIL OPEN FONT LICENSE' not in raw or b'Version 1.1' not in raw:
            raise ValueError('Notice OFL incomplète : '+rel)
        target = www/'licenses'/name
        if target.exists() and target.read_bytes() != raw:
            raise ValueError('Collision de notice : '+name)
        write(target, raw)
        notices.append({'font':rel,'notice':'licenses/'+name,'sha256':expected})
    return notices

def natif_local(t):
    """Retirer physiquement les services distants de la copie web Android.
    Marqueurs obligatoires et uniques : changement amont = arrêt, pas de repli."""
    def cut(start, end):
        nonlocal t
        if t.count(start)!=1 or t.count(end)!=1: raise ValueError('Couche native modifiée : '+start)
        a,b=t.index(start),t.index(end)
        if b<=a: raise ValueError('Ordre natif inattendu : '+start)
        t=t[:a]+t[b:]
    def remove_line(prefix):
        nonlocal t
        t,n=re.subn(r'^'+re.escape(prefix)+r'.*\n', '', t, flags=re.M)
        if n!=1: raise ValueError('Ligne native inattendue : '+prefix)
    cut("window.NATIF_IMAGES = 'site';", '/* GTA 6 Facile, couche appli')
    cut('/* GTA 6 Facile, couche appli', "(() => {\n  'use strict';\n  const C = window.Capacitor;\n  const SITE")
    for start,end in [
        ('  // chemin de la page', '  // ---------- styles propres'),
        ('  // ---------- illustrations originales', '  // ---------- batterie : la boucle'),
        ('  // ---------- images HD absentes', '  // ---------- adresse publique'),
        ('  // ---------- mises à jour à distance', '  // ---------- démarrage, barre'),
        ("    // iOS : geste natif de retour", "  } catch (e) {}\n})();\n\n/* Demande d'avis App Store"),
        ("/* Demande d'avis App Store", '/* GTA 6 Facile, appli seulement : version 1.0.0'),
        ('  async function compterOuverture()', '  function politiqueAppli()'),
    ]: cut(start,end)
    # Retour, partage, styles et outils locaux conservés.
    t=t.replace("  // ---------- styles propres", "  const CHEMIN = location.pathname === '/' ? '/index.html' : location.pathname;\n  // ---------- styles propres",1)
    for prefix in ["  const SCHEMA = ", "  const RETOUR_AUTH = ", "  const ROOT = ",
                   "    if (RETIREES.has(cible))", "    P.App && P.App.addListener('resume',", "    setTimeout(() => compterOuverture()"]:
        remove_line(prefix)
    t=t.replace("  function politiqueAppli() {", '  const TEXTE_STATS = "Aucun comptage des ouvertures dans ce brouillon Android.";\n  function politiqueAppli() {',1)
    t=t.replace("Statistiques (désactivées par défaut) :", "Statistiques (désactivées) :")
    # Le dernier bloc est propre à l'ancien compte, remplacé par la sauvegarde locale.
    marker='/* Compte : « Continuer sans compte »'
    if t.count(marker)!=1: raise ValueError('Ancien bloc compte inattendu')
    t=t[:t.index(marker)]
    forbidden=('P.Contenu','natifContenu','natifEssaiMaj','supabase','goatcounter','P.Browser','signInWithOAuth','compterOuverture','natif.retires','RETOUR_AUTH','P.PushNotifications')
    for word in forbidden:
        if word in t: raise ValueError('Service distant résiduel : '+word)
    return '/* GF Facile - couche locale Android uniquement. */\n'+t


def enlever_ressources_inactives(www):
    paths=('assets/supabase.min.js','assets/carte.js','assets/appli-carte.js',
           'assets/contenu-manifeste.json','assets/contenu-regles.json')
    remove={p for p in paths if (www/p).is_file()}
    # Aucune dépendance textuelle hors de l'ensemble supprimé. Refus plutôt
    # qu'une référence cassée si un écran change dans une prochaine version.
    for f in www.rglob('*'):
        if not f.is_file() or f.relative_to(www).as_posix() in remove or f.suffix.lower() not in TEXT: continue
        t=f.read_text()
        for rel in remove:
            nom=Path(rel).name
            if re.search(r'(?<![\w.-])'+re.escape(nom)+r'(?![\w.-])',t):
                raise ValueError('Ressource encore utilisée : '+rel+' dans '+str(f.relative_to(www)))
    result=[]
    for rel in sorted(remove):
        f=www/rel
        result.append({'path':rel,'sha256':sha(f.read_bytes()),'octets':f.stat().st_size})
        f.unlink()
    return result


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
                if rel == 'assets/natif.js': t = natif_local(t)
                t = t.replace('GTA <i>6</i> Facile','GF <i>Facile</i>')
                t = MARK.sub('GF Facile',t)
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
        report['notices_polices'] = joindre_notices_polices(www, allowed, allow.resolve().parent if allow else source, report['media_autorises_par_registre'])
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
        report['fonctions_restreintes'] = restreindre_fonctions_brouillon(www)
        report['ressources_inactives_retirees'] = enlever_ressources_inactives(www)
        report['fonctions_restreintes'].append('assets/natif.js (services distants retirés)')
        report['references_statiques_retirees'] = nettoyer_references_statiques(www)
        report['promotion_site_retiree'] = neutraliser_promotion_site(www)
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
        write(s/'index.html',b'<html><head><title>GTA 6 Facile</title></head><body>GTA <i>6</i> Facile <div class="drawer-sec drawer-social"><div><a data-evt="reseau/instagram-menu">GTA6Facile</a></div></div><a data-evt="reseau/facebook-pied">GTA6Facile</a><script src="assets/mesure.js" data-gc="gta6facile"></script><a href="https://gta6facile.fr">site</a><img src="missing.webp" alt="Photo" srcset="missing.webp 1x, licensed.png 2x"><link rel="preload" as="font" href="absent.woff2"><div style="background-image:url(missing.webp)">Texte</div></body></html>')
        write(s/'carte/index.html',b'<html><head><title>Carte</title></head><body></body></html>')
        native_fixture = """window.NATIF_IMAGES = 'site';
/* GTA 6 Facile, couche appli */
(() => {
  'use strict';
  const C = window.Capacitor;
  const SITE = 'https://gta6facile.fr';
  const SCHEMA = 'fr.gta6facile.app';
  const RETOUR_AUTH = SCHEMA + '://auth';
  const ROOT = location.origin + '/';
  // chemin de la page
  // ---------- styles propres
  // ---------- illustrations originales
  // ---------- batterie : la boucle
    if (RETIREES.has(cible)) throw Error();
  // ---------- images HD absentes
  // ---------- adresse publique
  // ---------- mises à jour à distance
  P.Contenu;
  // ---------- démarrage, barre
  try {
    P.App && P.App.addListener('resume', fn);
    // iOS : geste natif de retour
  } catch (e) {}
})();

/* Demande d'avis App Store */
/* GTA 6 Facile, appli seulement : version 1.0.0 */
  async function compterOuverture() { fetch('https://goatcounter.example'); }
  function politiqueAppli() {
    setTimeout(() => compterOuverture(), 3000);
  }
/* Compte : « Continuer sans compte » */
fetch('https://supabase.example');
"""
        write(s/'assets/natif.js',native_fixture.encode())
        for name in ('supabase.min.js','carte.js','appli-carte.js','contenu-manifeste.json','contenu-regles.json'):
            write(s/'assets'/name,b'{}')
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
        assert POLICY in (o/'www/carte/index.html').read_text()
        assert 'Repères hors ligne' in (o/'www/carte/index.html').read_text()
        assert (o/'www/assets/gf-reperes.js').is_file()
        page=(o/'www/index.html').read_text()
        assert 'assets/gf-visuel-indisponible.png' in page and 'Visuel indisponible — Photo' in page
        assert 'srcset="licensed.png 2x"' in page and 'absent.woff2' not in page and 'missing.webp' not in page
        assert 'background-image:none' in page
        assert 'GTA6Facile' not in page and 'data-gc=' not in page and 'drawer-social' not in page
        assert len(json.loads((o/'audit.json').read_text())['promotion_site_retiree'])==1
        assert "connect-src 'self'" in POLICY and "form-action 'none'" in POLICY
        assert 'server' not in json.loads((o/'capacitor.config.json').read_text())
        assert (o/'www/assets/icon-192.png').read_bytes()!=b'old icon'
        assert json.loads((o/'www/assets/illu.json').read_text())==[]
        assert json.loads((o/'www/assets/vg.json').read_text())==[]
        assert 'GF Facile - couche locale Android' in (o/'www/assets/natif.js').read_text()
        assert 'P.Contenu' not in (o/'www/assets/natif.js').read_text()
        assert not (o/'www/assets/supabase.min.js').exists()
        assert not (o/'www/assets/contenu-manifeste.json').exists()
        assert len(json.loads((o/'audit.json').read_text())['ressources_inactives_retirees'])==5
        try: natif_local(native_fixture.replace('  // ---------- démarrage, barre',''))
        except ValueError: pass
        else: raise AssertionError('Couche native inattendue acceptée')
        write(o/'www/assets/carte.js',b'{}')
        write(o/'www/reference.js',b'fetch("assets/carte.js")')
        try: enlever_ressources_inactives(o/'www')
        except ValueError: pass
        else: raise AssertionError('Dépendance active supprimée')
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
        # Contrôle des notices : fichier absent et altéré refusés ; copie exacte.
        font='assets/test.woff2'; notice='OFL-test.txt'
        raw=b'Copyright Fixture\nSIL OPEN FONT LICENSE Version 1.1\n'
        entry={font:{'notice':notice,'notice_sha256':sha(raw)}}
        for test in (None,b'altered'):
            if test is not None: write(r/notice,test)
            try: joindre_notices_polices(o/'www',entry,r,[font])
            except ValueError: pass
            else: raise AssertionError('Notice absente/altérée acceptée')
        write(r/notice,raw)
        notices=joindre_notices_polices(o/'www',entry,r,[font])
        assert len(notices)==1 and (o/'www/licenses'/notice).read_bytes()==raw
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
