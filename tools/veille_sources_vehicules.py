#!/usr/bin/env python3
"""Veille différentielle des bases de véhicules (19 h 51).

Compare les listes de véhicules publiées par GTABase, GTA6 Intel et gta6cars
(plans de site publics) à l'instantané rapports/vehicules/sources-etat.json et
affiche seulement les nouveautés et les disparitions. Lecture seule sur le site :
n'écrit l'instantané qu'avec --maj. Une nouveauté n'est jamais publiée
automatiquement : elle doit être recoupée (règle de fiabilité, CLAUDE.md).
Sources inaccessibles depuis la session (proxy ou refus du site) : GTA6.house,
SPACE4GAMES, GamesRadar+, Reddit, NiaMeowDB, Games.gg, Fandom ; voir
rapports/vehicules/comparaison-sources-11-12.md.

Depuis le 11/12 :
- chaque source porte un rôle : GTA6 Intel et gta6cars recopient GTA Wiki, ils
  servent seulement à DÉTECTER une nouveauté, jamais à la confirmer ;
- GTA Wiki (fichiers envoyés depuis la dernière veille) : nouveaux rendus de
  véhicules (« Nom-GTAVI-FrontQuarter… ») et nouvelles captures officielles
  (« GTAVI-… ») ; un rendu qui correspond à une fiche sans photo est signalé ;
- fiches sans image : liste tenue à jour à chaque passage.
"""
import json, re, sys, urllib.request
ETAT = 'rapports/vehicules/sources-etat.json'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; veille-gta6facile)'}

def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40) as r:
        return r.read().decode('utf-8', 'replace')

def locs(u):
    return re.findall(r'<loc>([^<]+)</loc>', get(u))

def gtabase():
    out = []
    for sm in locs('https://www.gtabase.com/sitemap.xml'):
        if '4seo' in sm and 'en-GB' in sm:
            out += [x for x in locs(sm) if '/gta-6/vehicles/' in x and not x.rstrip('/').endswith('/vehicles')]
    return out

# rôle de chaque source : 'reference' peut compter pour la règle des deux sources ; 'derivee' = détection seulement
ROLE = {'gtabase': 'reference', 'gta6intel': 'derivee (recopie GTA Wiki)', 'gta6cars': 'derivee (recopie GTA Wiki)'}
WIKI = 'https://gta.wiki/api.php?action=query&list=allimages&aisort=timestamp&aidir=older&ailimit=500&aiprop=timestamp&format=json'
RENDU = re.compile(r'^(.+?)-GTAVI-(FrontQuarter|RearQuarter|Front|Rear|Side|Top|Interior)', re.I)

def cle(t):
    return re.sub(r'[^a-z0-9]', '', t.lower())

def wiki_recents(depuis):
    """Fichiers GTA VI envoyés sur GTA Wiki depuis l'horodatage donné (au plus 2 500)."""
    out, cont = [], ''
    for _ in range(5):
        d = json.loads(get(WIKI + '&aiend=' + depuis + cont))
        out += [x for x in d['query']['allimages'] if 'GTAVI' in x['name']]
        if 'continue' not in d:
            break
        cont = '&aicontinue=' + urllib.request.quote(d['continue']['aicontinue'])
    return out

def sans_image():
    v = json.load(open('data/catalogue.json'))['vehicules']
    return {x['slug']: x['nom'] for x in v if not x.get('img')}

SOURCES = {
    'gtabase': gtabase,
    'gta6intel': lambda: locs('https://gta6intel.com/sitemaps/database-vehicles.xml'),
    'gta6cars': lambda: [x for x in locs('https://gta6allcars.com/sitemap-en.xml') if '/gta6/' in x],  # même contenu que gta6cars.org (hôte non autorisé)
}

def main():
    etat = json.load(open(ETAT))
    rapport = {}
    for nom, f in SOURCES.items():
        try:
            now = sorted(set(f()))
        except Exception as e:  # source momentanément inaccessible : on le dit, sans conclure
            rapport[nom] = {'erreur': str(e)[:120]}
            continue
        avant = set(etat.get(nom, []))
        if not now:
            rapport[nom] = {'erreur': 'liste vide (structure du plan de site changée ?)'}
            continue
        rapport[nom] = {'total': len(now), 'nouveaux': sorted(set(now) - avant), 'disparus': sorted(avant - set(now))}
        if '--maj' in sys.argv:
            etat[nom] = now
    for nom in SOURCES:
        rapport[nom]['role'] = ROLE[nom]
    # GTA Wiki : nouveaux rendus et captures depuis la dernière veille
    depuis = etat.get('wiki_depuis', '2026-12-11T00:00:00Z')
    manque = sans_image()
    connus = {cle(x['slug']) for x in json.load(open('data/catalogue.json'))['vehicules']}
    try:
        fichiers = wiki_recents(depuis)
        rendus = sorted({m.group(1) for x in fichiers if (m := RENDU.match(x['name']))})
        a_comparer = {cle(n.split(' ', 1)[-1]): s for s, n in manque.items()} | {cle(n): s for s, n in manque.items()}
        rapport['gtawiki'] = {
            'role': 'reference (rendus et captures)', 'depuis': depuis,
            'nouveaux_rendus_vehicules': rendus,
            'rendus_pour_fiches_sans_photo': sorted({a_comparer[cle(r)] for r in rendus if cle(r) in a_comparer}),
            'rendus_sans_fiche (a recouper)': sorted(r for r in rendus if not any(cle(r) in k or k.endswith(cle(r)) for k in connus)),
            'nouvelles_captures': sorted(x['name'] for x in fichiers if x['name'].startswith('GTAVI-') and not RENDU.match(x['name']))[:50],
        }
        if fichiers and '--maj' in sys.argv:
            etat['wiki_depuis'] = max(x['timestamp'] for x in fichiers)
    except Exception as e:
        rapport['gtawiki'] = {'erreur': str(e)[:120]}
    rapport['fiches_sans_image'] = {'total': len(manque), 'slugs': sorted(manque)}
    print(json.dumps(rapport, ensure_ascii=False, indent=1))
    if '--maj' in sys.argv:
        json.dump(etat, open(ETAT, 'w'), ensure_ascii=False, indent=0)

if __name__ == '__main__':
    main()
