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
    print(json.dumps(rapport, ensure_ascii=False, indent=1))
    if '--maj' in sys.argv:
        json.dump(etat, open(ETAT, 'w'), ensure_ascii=False, indent=0)

if __name__ == '__main__':
    main()
