#!/usr/bin/env python3
"""Méga-audit : collections GTA VI, rapprochement objet par objet entre les cartes intégrées de GTA Wiki (extension gloopmap,
données gtadb.org, même repère de coordonnées que la carte du site) et nos repères (docs/data/carte.json), par sous-catégorie.
Un objet est « présent » si un de nos repères de la même sous-catégorie est à moins de SEUIL unités. 1 requête / 2 s, cache.
Usage : b20... <carte.json> <cache> <sortie.json>"""
import sys, os, re, json, html, time, math, urllib.request
CARTE, C, OUT = sys.argv[1:4]; os.makedirs(C, exist_ok=True); SEUIL = 40
PAGES = {  # page GTA Wiki -> sous-catégorie(s) de la carte
 'Cocaine_Flamingos': ['Flamant à cocaïne'], 'Underwater_Discoveries': ['Découverte sous-marine'], 'WAiNK_Scans': ['Scan WAiNK'],
 "Jason%27s_Magazine_Styles": ['Magazine de style'], "Lucia%27s_Magazine_Styles": ['Magazine de style'], 'Magazine_Tattoos': ['Magazine de style', 'Magazine ou BD'],
 'Luxury_Watches': ['Montre de luxe'], 'Ahol_Street_Art': ['Street art Ahol'], 'Book_Swaps': ['Boîte à livres'], 'Meditation_Spots': ['Méditation'],
 'Unique_Playlists': ['Playlist unique'], '1010_Murals': ['Fresque 1010'], 'Base_Jumps': ['Saut BASE'], 'Stunt_Jumps_in_GTA_VI': ['Saut de cascade'],
 'Knife_Flights': ['Vol en rase-mottes'], 'Under_the_Bridge': ['Passage sous un pont'], 'Collectible_Card_Sets': ['Carte à collectionner'],
 'Magazines,_Books_%26_Comics': ['Magazine ou BD'], 'Animals_in_GTA_VI': ['Chasse'],
}
def get(p):
    f = os.path.join(C, re.sub(r'[^\w]', '_', p) + '.html')
    if os.path.exists(f): return open(f, encoding='utf8').read()
    try: t = urllib.request.urlopen(urllib.request.Request('https://gta.wiki/w/' + p, headers={'User-Agent': 'Mozilla/5.0 (audit)'}), timeout=40).read().decode('utf8', 'ignore')
    except Exception: t = ''
    time.sleep(2); open(f, 'w', encoding='utf8').write(t); return t
feats = json.load(open(CARTE))['features']
res = {}
for page, sous in PAGES.items():
    t = get(page); cartes = []
    for m in re.finditer(r'<div class="ext-gloopmap"[^>]*data-mw-json="([^"]*)"(.*?)(?=<div class="ext-gloopmap"|<h2|$)', t, re.S):
        j = json.loads(html.unescape(m.group(1)))
        pops = {int(k): [html.unescape(re.sub('<[^>]+>', '', s)).strip() for s in re.findall(r'<span>(.*?)</span>', v, re.S)]
                for k, v in re.findall(r'data-mw-marker-index="(\d+)">(.*?)</div>', m.group(2), re.S)}
        for i, mk in enumerate(j.get('markers', [])):
            if mk.get('categoryId') == 'area' or 'position' not in mk: continue
            cartes.append({'pos': mk['position'], 'nom': ' · '.join(pops.get(i, [])) or None})
    uniq = []
    for o in cartes:  # une page peut contenir plusieurs cartes (carte générale + cartes par section) : doublons retirés (< 5 unités)
        d = next((u for u in uniq if math.dist(u['pos'], o['pos']) < 5), None)
        if d is None: uniq.append(o)
        elif not d['nom'] and o['nom']: d['nom'] = o['nom']
    cartes = uniq
    nous = [f for f in feats if f['properties'].get('sous') in sous]
    pts = [(f['geometry']['coordinates'], f['properties']['id'], f['properties'].get('nom')) for f in nous]
    absents, presents, utilises = [], 0, set()
    for o in cartes:
        best = min(pts, key=lambda p: math.dist(p[0], o['pos'])) if pts else None
        d = math.dist(best[0], o['pos']) if best else 1e9
        if d <= SEUIL: presents += 1; utilises.add(best[1])
        else: absents.append({**o, 'repere_le_plus_proche': best[1] if best else None, 'distance': round(d)})
    res[page] = {'sous_categories': sous, 'objets_wiki': len(cartes), 'presents_chez_nous': presents, 'absents_chez_nous': absents,
                 'nos_reperes': len(nous), 'nos_reperes_sans_objet_wiki': [p[1] + ' · ' + (p[2] or '') for p in pts if p[1] not in utilises] if len(PAGES) and len([q for q, s in PAGES.items() if s == sous]) == 1 else 'partagé entre plusieurs pages'}
    print(f"{page:32} wiki {len(cartes):4}  présents {presents:4}  absents {len(absents):3}  nos repères {len(nous):4}")
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
