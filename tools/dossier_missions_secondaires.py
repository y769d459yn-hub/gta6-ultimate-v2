import json, re, sys
S, REPO = sys.argv[1], sys.argv[2]
d = json.load(open(f'{S}/lots/lot5.json')); d = d if isinstance(d, list) else d[list(d)[0]]
FUSIONNES = {'o-fence-007': 'moses-watkins'}  # atelier de Moses : doublon (6 unités) du repère « Moses · Watkins Auto Parts »
ids = {'o-' + l['id'] for l in json.load(open(f'{REPO}/data/carte-ogm.json'))['lieux']}
DEJA_COMPLET = {'Take Out Kitty Litter', 'Spin On This'}
def base(x):
    x = re.sub(r'\s*\(.*\)', '', x).strip()
    return {'Pilot Pete': 'Pilot Pete', 'Cecilia Richardson': 'Andy', 'Andy': 'Andy', 'Rosebud': 'Dodos Rising', 'Noah': 'Dodos Rising', 'Tyler': 'Dodos Rising', 'Yvonne': 'Dodos Rising', 'Billy et Wyman': 'Billy', 'Yago': 'Yago', 'Alvan West': 'Alvan West'}.get(x, x)
def fin(t): t = (t or '').strip(); return t if not t or t.endswith(('.', '!', '?', '»')) else t + '.'
groupes, ordre, sources = {}, [], {}
for x in d:
    if x['nom_vo'] in DEJA_COMPLET: continue
    t = x['type']
    g = 'Rencontres aléatoires' if 'rencontre' in t else 'Missions secrètes' if 'secrète' in t else base(x['donneur'])
    if g.startswith('Aucun') or g in ('Un fermier', 'Le Chasseur'): g = 'Missions secrètes'
    if g not in groupes: groupes[g] = []; ordre.append(g)
    nom = x['nom_fr'] if x['nom_fr'] != x['nom_vo'] else x['nom_vo']
    if x['nom_fr'] != x['nom_vo'] and x['nom_vo'] not in nom: nom = f"{nom} ({x['nom_vo']})"
    parts = []
    if x.get('chapitre'): parts.append(f"{fin(x['chapitre'])}")
    if x.get('donneur') and g in ('Missions secrètes', 'Rencontres aléatoires') and not x['donneur'].startswith('Aucun'): parts.append(f"Avec : {fin(x['donneur'])}")
    if x.get('deblocage'): parts.append(f"Déblocage : {fin(x['deblocage'])}")
    if x.get('depart'): parts.append(f"Départ : {fin(x['depart'])}")
    if x.get('etapes'): parts.append('Déroulé : ' + ' '.join(f'{i}) {fin(e)}' for i, e in enumerate(x['etapes'], 1)))
    if x.get('recompenses'): parts.append(f"Récompense : {fin(x['recompenses'])}")
    if 'titre' in (x.get('remarques') or '').lower(): parts.append('Titre anglais à confirmer.')
    it = {'t': nom, 'd': ' '.join(parts)}
    rc = [r if r.startswith('o-') else 'o-' + r for r in (x.get('repere_carte') or [])] if isinstance(x.get('repere_carte'), list) else (['o-' + x['repere_carte'].removeprefix('o-')] if x.get('repere_carte') else [])
    rc = [r for r in rc if r in ids]
    # repères amont fusionnés à l'import avec un repère du site (même lieu) : on pointe vers le repère conservé
    rc = [FUSIONNES.get(r, r) for r in rc]
    if rc: it['carte'] = rc[0]
    if x['nom_vo'] == "Randy's Wish List": it['lien'] = 'astuces/liste-randy/'
    groupes[g].append(it)
    for u in x.get('sources') or []:
        if u not in sources: sources[u] = re.sub(r'^https?://(www\.)?', '', u).split('/')[0]
TITRES = {'Missions secrètes': 'Missions secrètes (sans marqueur)', 'Rencontres aléatoires': 'Rencontres aléatoires récurrentes'}
ICONES = ['compass', 'plane', 'star', 'person', 'target', 'car', 'money', 'flag', 'secret', 'eye']
sections = []
for i, g in enumerate(sorted(ordre, key=lambda g: (g in ('Missions secrètes', 'Rencontres aléatoires'), -len(groupes[g])))):
    sections.append({'titre': TITRES.get(g, 'Missions Dodos Rising' if g == 'Dodos Rising' else (f"Missions d'{g}" if g[0] in 'AEIOUY' else f'Missions de {g}')), 'icon': 'secret' if g == 'Missions secrètes' else 'eye' if g == 'Rencontres aléatoires' else 'person', 'items': groupes[g]})
N = sum(len(s['items']) for s in sections)
def nomsrc(h): return {'gtabase.com': 'GTABase', 'gta.fandom.com': 'GTA Wiki (Fandom)'}.get(h, h)
D = {'slug': 'missions-secondaires', 'icon': 'compass', 'couleur': '#ff9a1f', 'court': 'Missions secondaires',
     'titre': 'Missions secondaires et inconnus de GTA 6',
     'seo': 'Missions secondaires GTA 6 : inconnus, missions secrètes et récompenses',
     'desc': f"Les {N} missions secondaires de GTA 6 hors histoire : inconnus (Skunk Ape, Pilot Pete, Cellerica, Papa Audacity…), missions secrètes (bunkers Russo, Satan, OVNI), déblocage, déroulé et récompenses.",
     'reponse': "En plus des missions de l'histoire, Leonida compte des dizaines de missions d'« inconnus » : un personnage (Kirk et le Skunk Ape, Pilot Pete, Andy et Cellerica, Papa Audacity…) te contacte ou t'attend quelque part, souvent après une condition précise (chapitre, prospectus, appel). Certaines missions secrètes n'ont aucun marqueur : bunkers du président Russo, Satan, enlèvement par un OVNI. Pour chacune : déblocage, déroulé et récompense, avec le lien vers la carte quand le point de départ est connu.",
     'sections': sections,
     'liens': ['missions/', 'dossiers/secrets/', 'carte/', 'astuces/liste-randy/'],
     'faq': [["Comment débloquer les missions d'inconnus dans GTA 6 ?", "La plupart apparaissent au fil des chapitres ; d'autres se lancent en lisant un prospectus, en répondant à un appel ou en passant au bon endroit (parfois la nuit). Le déblocage de chaque mission est indiqué ci-dessus."],
             ["Les missions secondaires comptent-elles pour le 100 % ?", "Une partie oui : consulte le menu Progression du jeu et notre dossier 100 %."],
             ["Quelle mission secondaire rapporte le plus ?", "Les livraisons aériennes de Pilot Pete (chapitre 4) paient environ 20 000 $ chacune selon GTABase."]],
     'sources': [[nomsrc(h) + ' : ' + u.split('/')[-1].replace('-', ' ').replace('_', ' ') if u.split('/')[-1] else nomsrc(h), u] for u, h in sources.items()], 'maj': '2026-12-08'}
p = f'{REPO}/data/dossiers.json'; J = json.load(open(p))
J['dossiers'] = [x for x in J['dossiers'] if x['slug'] != 'missions-secondaires'] + [D]
json.dump(J, open(p, 'w'), ensure_ascii=False, indent=1)
print(N, len(sections), [ (s['titre'], len(s['items'])) for s in sections], len(sources))
