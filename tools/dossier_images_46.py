import json, os, re, subprocess, shutil, io
from PIL import Image
S = '/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad'
OUT = S + '/dossier46/dossier-46-vehicules'
CACHE = S + '/refcache'; os.makedirs(CACHE, exist_ok=True)
shutil.rmtree(S + '/dossier46', ignore_errors=True); os.makedirs(OUT)
D = json.load(open(S + '/wt-inv/rapports/vehicules/dossier-images-ia-11-12.json'))['vehicules']
R = json.load(open(S + '/refs-wiki-46.json'))
CAT = json.load(open(S + '/wt-all/data/catalogue.json'))
VD = {x['slug']: x for x in CAT['vehicules']}; VD.update(CAT['fiches'])
TEST = set()
t = json.load(open(S + '/wt-all/data/seo-test.json'))
for v in t.values():
    if isinstance(v, list):
        for p in v: TEST.add((p if isinstance(p, str) else (p.get('url') or p.get('page') or '')).strip('/').split('/')[-1])
STEM = {'albany-alpha': r'^Alpha-', 'buckingham-windsor': r'^Windsor-', 'grotti-itali-gto': r'^ItaliGTO-', 'imponte-df8-90': r'^DF890-',
 'obey-tailgater': r'^Tailgater-', 'vapid-dominator-gtx': r'^DominatorGTX-', 'western-cliffhanger': r'^Cliffhanger-', 'zirconium-stratum': r'^Stratum-',
 'declasse-impaler-80': r'^Impaler1980-', 'ubermacht-sentinel-85': r'^(Sentinel1985|SentinelClassic)-', 'albany-buccaneer-custom': r'^Buccaneer-GTAVI-(Marketing.*Quarter|Trailer1\.)',
 'bravado-bison-900-95-lifted': r'^Bison900MonsterTruck-', 'bravado-gauntlet-custom-69': r'^GauntletClassicCustom-', 'bravado-gauntlet-hellfire': r'^GauntletHellfire-GTAVI-AnExtendedLook(-[1-4])?\.',
 'bravado-youga': r'^YougaClassic', 'declasse-yosemite-67': r'^Yosemite1967-GTAVI-Collection\.', 'gallivanter-baller-ii': r'^Baller2-GTAVI-(OfficialScreenshot|AnExtendedLook|Trailer1\.)',
 'jobuilt-phantom': r'^Phantom-GTAVI-OfficialScreenshot', 'obey-tailgater-s': r'^TailgaterS-GTAVI-(Front|Rear)Quarter', 'pfister-comet-88': r'^Comet1988-GTAVI-Collection\.',
 'vapid-dominator-asp': r'^DominatorASP-GTAVI-(FrontQuarter|OfficialScreenshot)', 'vapid-dominator-65': r'^Dominator-GTAVI-(Front|Rear)Quarter',
 'vapid-montagne-pickup-lifeguard': r'^MontagnePickup-GTAVI-(Front|Rear)Quarter\.', 'ubermacht-apoc-cabrio': r'^APOC-', 'vapid-caracara': r'^Caracara4x4-GTAVI-FrontQuarter\.', 'vysser-neo': r'^Neon-GTAVI-FrontQuarter'}
# comparaison seulement (autre modèle ou variante proche : jamais à reproduire)
COMPAR = {'vapid-caracara': 'Caracara 4x4 : AUTRE variante, comparaison seulement', 'vysser-neo': 'Pfister Neon : AUTRE modèle, ne pas confondre',
 'vapid-montagne-pickup-lifeguard': 'Montagne Pickup civil : même carrosserie, sans la livrée Lifeguard'}
P2 = {'declasse-impaler-80', 'ubermacht-sentinel-85'}
HORS = {'vapid-dominator-65': "les rendus « Dominator » de GTA Wiki montrent une Dominator moderne (années 2010), pas le modèle de 1965",
 'buckingham-windsor': "les fichiers « Windsor » de GTA Wiki montrent une marque d'alcool, pas la voiture"}
INSUF = {'albany-alpha': "insigne « Alpha » et vue intérieure seulement (bandes-annonces 1 et 2) : apparence de la voiture inconnue",
 'grotti-itali-gto': "visible seulement de très loin dans la bande-annonce 1", 'zirconium-stratum': "visible seulement de loin, de nuit, dans la bande-annonce 1"}
PARTIEL = {'imponte-df8-90': "affiche de vente aux enchères (Motor Market) : petite photo partielle", 'obey-tailgater': "vue arrière de nuit (bande-annonce 1)",
 'vapid-dominator-gtx': "vue avant floue, de nuit (bande-annonce 1)", 'western-cliffhanger': "capture officielle (Edge), moto partiellement masquée par un personnage"}
P4 = {'bravado-gauntlet-custom-69', 'declasse-yosemite-67', 'jobuilt-phantom', 'vapid-dominator-asp'}
DIFF = {
 'declasse-impaler-80': "Contrôle du 11/12 : les deux captures officielles que GTA Wiki classe « Impaler 1980 » (Vice City 09 et 22) montrent elles aussi une berline surélevée à grandes jantes chromées, comme la photo actuelle. GTA6 Intel liste par ailleurs une « Impaler '80 Donk ». La photo actuelle n'est donc pas prouvée fausse : il faut d'abord établir si la version de série (hauteur normale) existe et à quoi elle ressemble. Ne rien générer avant.",
 'ubermacht-sentinel-85': "La photo actuelle (GTA Wiki « Sentinel Classic ») montre un cabriolet capote. La bande-annonce 1 (« Sentinel1985 ») montre le coupé. Le nom « Sentinel '85 » de la fiche n'est rattaché avec certitude à aucune des deux images : vérifier avant tout remplacement.",
 'ubermacht-apoc-cabrio': "GTA Wiki ne connaît qu'un « APOC » dans GTA VI (ancien nom Zion Cabrio) : ses rendus montrent un coupé-cabriolet à capote souple, cohérent avec la photo actuelle (capote baissée). La fiche Apoc et la fiche Apoc (Cabrio) désignent probablement le même véhicule : regroupement à valider.",
 'bravado-youga': "Les références « YougaClassic » montrent le van ; la vue « Livery » porte une livrée : ne pas la reproduire si la fiche décrit le modèle de série.",
 'vapid-dominator-65': "Ne pas confondre avec la Dominator moderne (rendu GTA Wiki « Dominator ») ni avec la Dominator 1967. Aucune référence nette de la version 1965 trouvée.",
 'obey-tailgater-s': "Remplacement direct possible par le rendu authentique GTA Wiki « TailgaterS-GTAVI-FrontQuarter » (aucune IA nécessaire) — fiche du test SEO : après le 24/12.",
 'pfister-comet-88': "Remplacement direct possible par le rendu authentique GTA Wiki « Comet1988-GTAVI-Collection » (aucune IA nécessaire) — fiche du test SEO : après le 24/12.",
 'vapid-dominator-asp': "Le meilleur rendu authentique connu (DominatorASP FrontQuarter) est déjà celui du site : pas d'amélioration authentique disponible.",
 'declasse-yosemite-67': "Le rendu authentique « Yosemite1967 Collection » est déjà celui du site.",
 'ubermacht-apoc': "",
 'albany-buccaneer-custom': "La photo actuelle montre une Buccaneer bleue à toit fixe ; les rendus officiels « West Coast Customs » montrent une Buccaneer verte décapotable personnalisée (autre exemplaire). Ne pas mélanger les deux.",
 'bravado-bison-900-95-lifted': "La fiche décrit la version monster truck : utiliser les captures officielles « Bison900MonsterTruck », pas le Bison 900 '95 de série.",
}
def dl(name, url):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p): subprocess.run(['curl', '-sfL', '-o', p, url])
    return p if os.path.exists(p) and os.path.getsize(p) > 1000 else None
def webp(src, dest, maxw=1920):
    im = Image.open(src).convert('RGB')
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=85, method=4); return im.size, Image.open(src).size
def actuelle(slug):
    for d in ('catalogue-hd', 'catalogue', 'photos-hd', 'photos'):
        p = f'{S}/wt-all/src/{d}/{slug}.webp'
        if os.path.exists(p): return p
index = []
for x in D:
    slug = x['fiche']; v = VD.get(slug, {}); nom = v.get('nom') or x.get('nom') or slug
    refs = [(n, u.split('?')[0]) for n, u in R.get(slug, []) if slug in STEM and re.search(STEM[slug], n)][:6]
    if slug in HORS: refs = []
    sans_photo = x['raison'].startswith('aucune photo')
    auth = [r for r in refs if slug not in COMPAR]
    if sans_photo: prio = 'P1' if auth and slug not in INSUF else 'P5'
    elif slug in P2: prio = 'P2'
    elif slug in P4: prio = 'P4'
    else: prio = 'P3'
    dossier = f'{OUT}/{prio}-{slug}'; os.makedirs(dossier + '/references')
    cur = actuelle(slug); cur_txt = 'aucune (image de partage générique)'
    if cur:
        im = Image.open(cur); shutil.copy(cur, dossier + '/actuelle.webp'); cur_txt = f'actuelle.webp ({im.width}×{im.height})'
    lignes = []
    for n, u in refs:
        p = dl(n, u)
        if not p: continue
        f = re.sub(r'\.(png|jpe?g)$', '.webp', n, flags=re.I)
        (w, h), (ow, oh) = webp(p, f'{dossier}/references/{f}')
        lignes.append(f'- `references/{f}` — original {ow}×{oh} : https://gta.wiki/w/File:{n}' + (f' — **{COMPAR[slug]}**' if slug in COMPAR else ''))
    if not lignes: os.rmdir(dossier + '/references')
    sources = [f"- {s['nom']} : {s['url']}" for s in v.get('sources', [])]
    test = slug in TEST or 'test SEO' in x['raison']
    note = HORS.get(slug) or INSUF.get(slug) or PARTIEL.get(slug)
    if note: lignes.insert(0, '> Contrôle visuel du 11/12 : ' + note + '.')
    if prio == 'P5':
        consigne = "Ne pas générer : aucune référence authentique GTA VI. Recherche à poursuivre (bandes-annonces, captures officielles, GTABase, GTA Wiki)."
    else:
        if slug == 'declasse-impaler-80': consigne = 'Ne pas générer tant que la variante n\'est pas établie (voir ci-dessus).'
    if prio != 'P5' and slug != 'declasse-impaler-80':
        consigne = (x.get('consigne_chatgpt') or f"Rendu trois-quarts avant, 16:9, 1920×1080, fond neutre uni, éclairage studio doux. Véhicule : {nom}.").split(' Reproduire')[0] + \
            " Reproduire exactement la carrosserie, les proportions, la génération, les feux, les pare-chocs, la calandre, les jantes, les équipements et la livrée visibles sur les images du dossier « references ». N'ajouter aucun logo réel ni détail absent des références ; ne rien inventer. Image marquée « illustration » sur le site."
    md = [f'# {prio} — {nom}', '', f'- **Fiche** : https://gta6facile.fr/vehicules/{slug}/', f'- **Nom exact** : {nom}', f"- **Variante** : {v.get('modele') or nom}" + (f" (inspiration réelle : {v['inspiration']})" if v.get('inspiration') else ''),
          f"- **Problème** : {x['raison']}", f'- **Image actuelle** : {cur_txt}', '- **Fichier final attendu** : `' + slug + '.webp`, 1920×1080 (16:9), WebP qualité 80, sans texte ni filigrane ajouté',
          f"- **Fiche du test SEO** : {'oui — aucune modification avant la fin du test' if test else 'non'}", '', '## Références authentiques', ''] + (lignes or ['- aucune trouvée (GTA Wiki interrogé le 11/12, préfixes de fichiers « GTAVI »)']) + \
         ['', '## Sources de la fiche', ''] + (sources or ['- aucune']) + ['', '## Différences avec les autres variantes', '', DIFF.get(slug, 'Aucune confusion de variante signalée.'), '', '## Consigne pour ChatGPT', '', consigne, '']
    open(dossier + '/LISEZ-MOI.md', 'w').write('\n'.join(md))
    index.append(dict(priorite=prio, fiche=slug, nom=nom, references=len(lignes), test_seo=test, probleme=x['raison']))
index.sort(key=lambda r: (r['priorite'], r['fiche']))
L = ['# Dossier images — 46 véhicules (11/12/2026)', '', "Classement : P1 sans photo mais référence authentique ; P2 mauvaise variante ; P3 floue ou mal cadrée ; P4 qualité améliorable ; P5 aucune référence authentique (ne rien générer).",
     "Une image IA n'est jamais une preuve et ne remplace pas une image authentique : quand une référence officielle de bonne qualité existe (rendu GTA Wiki « FrontQuarter »), la remplacer directement est préférable. Aucune image n'a été générée.", '',
     '| Priorité | Fiche | Références | Test SEO | Problème |', '|---|---|---|---|---|']
L += [f"| {r['priorite']} | {r['nom']} (`{r['fiche']}`) | {r['references']} | {'oui' if r['test_seo'] else ''} | {r['probleme']} |" for r in index]
open(OUT + '/INDEX.md', 'w').write('\n'.join(L) + '\n')
json.dump(index, open(OUT + '/index.json', 'w'), ensure_ascii=False, indent=1)
import collections; print(collections.Counter(r['priorite'] for r in index), sum(r['references'] for r in index))
