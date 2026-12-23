#!/usr/bin/env python3
"""Lot 25 : approfondissement. (1) Entrées dont les sources citées sont illisibles : recherche des mêmes faits dans tout le
corpus relevé (autres sources lisibles). (2) Entrées « recoupées » : contrôle de contexte. Un nombre n'est retenu que s'il
apparaît dans la source à moins de 250 caractères d'un nom propre de la même phrase de l'entrée (même lieu, objet ou
personnage) ; un nombre sans ancre reste « sans contexte ». Usage : b25 <data> <cache srcs> <dossier extra> <b24.json> <sortie>"""
import json, re, sys, os, glob, html, unicodedata, collections
DATA, CACHE, EXTRA, B24, OUT = sys.argv[1:6]
sys.path.insert(0, os.path.dirname(__file__))
n = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
idx = json.load(open(os.path.join(CACHE, 'index.json'))); SRC = json.load(open(os.path.join(DATA, 'sources.json')))
def lire(f):
    t = open(f, errors='ignore').read()
    if f.endswith('.txt'):
        c, _, t = t.partition('\n'); return t if c == '200' else ''
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))))
CORPUS = {}
for u, h in idx.items():
    t = lire(os.path.join(CACHE, h + '.txt')) if os.path.exists(os.path.join(CACHE, h + '.txt')) else ''
    if len(t) > 800: CORPUS[u] = t
for f in glob.glob(os.path.join(EXTRA, '**', '*.*'), recursive=True):
    if f.endswith(('.html', '.txt')):
        t = lire(f)
        if len(t) > 800: CORPUS['extra:' + os.path.relpath(f, EXTRA)] = t
NORM = {u: n(t) for u, t in CORPUS.items()}
NOMP = re.compile(r"\b([A-Z][A-Za-z'’&-]{2,}(?: (?:[A-Z0-9][A-Za-z0-9'’&-]*|of|the|de|del|la))*)")
FRW = set('Le La Les Un Une Des Du De Dans Pour Avec Sans Sur Sous Au Aux Et Ou Si Quand Après Avant Il Elle Ce Cette Tu Va Prends Fais Ouvre Termine Lance Utilise Regarde Entre Sors Achète Vends Tape Monte Pas Plus Chaque Tous Toutes Où Comment Quel Non Oui Selon Code Mission Carte Jason Lucia GTA Leonida PS5 Xbox Rockstar Coffre Butin Garde Attention Vérifié'.split())
def phrases(txt): return [p for p in re.split(r'(?<=[.!?;:])\s+|\s*\|\s*', txt) if p.strip()]
def ancres(p): return [a for a in NOMP.findall(p) if a.split()[0] not in FRW and len(n(a)) >= 4]
def nombres(p): return [re.sub(r'[  ]', '', x) for x in re.findall(r'(?<![\w.,])(\d{1,3}(?:[  ]\d{3})+|\d{2,})(?![\w])', p) if not (len(x) == 4 and x.startswith('20'))]
def variantes(v):
    out = {v}
    if len(v) > 3: out |= {f'{int(v):,}', f'{int(v):,}'.replace(',', ' '), f'{int(v):,}'.replace(',', '.')}
    return out
def contexte(v, anc, t):
    for var in variantes(v):
        for m in re.finditer(r'(?<![\d,.])' + re.escape(var) + r'(?![\d])', t):
            z = n(t[max(0, m.start() - 250): m.end() + 250])
            if any(n(a) in z for a in anc): return True
    return False
def juger(txt, urls):
    T = [CORPUS[u] for u in urls if u in CORPUS]
    res = {'en_contexte': 0, 'sans_ancre': 0, 'hors_contexte': [], 'absents': []}
    for p in phrases(txt):
        anc = ancres(p)
        for v in nombres(p):
            if not anc: res['sans_ancre'] += 1; continue
            if any(contexte(v, anc, t) for t in T): res['en_contexte'] += 1
            elif any(any(re.search(r'(?<![\d,.])' + re.escape(x) + r'(?![\d])', t) for x in variantes(v)) for t in T): res['hors_contexte'].append(f'{v} ~ {anc[0]}')
            else: res['absents'].append(f'{v} ~ {anc[0]}')
    return res
def ailleurs(txt, exclure):
    faits = [(v, ancres(p)) for p in phrases(txt) for v in nombres(p) if ancres(p)]
    noms = sorted({a for p in phrases(txt) for a in ancres(p)}, key=len, reverse=True)[:8]
    trouv = collections.Counter()
    for u, t in CORPUS.items():
        if u in exclure: continue
        s = sum(1 for v, anc in faits if contexte(v, anc, t)) + sum(1 for a in noms if n(a) in NORM[u])
        if s: trouv[u] = s
    tot = len(faits) + len(noms)
    best = trouv.most_common(3)
    return tot, [(re.sub(r'^https?://(www\.)?([^/]+).*', r'\2', u), s) for u, s in best]
b24 = json.load(open(B24))['detail']
ENT = {}
A = json.load(open(os.path.join(DATA, 'astuces.json'))); A = A.get('astuces', A) if isinstance(A, dict) else A
for a in A: ENT['astuce:' + a['slug']] = (' | '.join([a.get('reponse', ''), ' | '.join(a.get('etapes', [])), ' | '.join(a['asavoir']) if isinstance(a.get('asavoir'), list) else str(a.get('asavoir', ''))]), [SRC[s]['u'] for s in a.get('sources', []) if s in SRC], a.get('statut'))
for e in json.load(open(os.path.join(DATA, 'encyclopedie.json'))): ENT['encyclopedie:' + e['slug']] = (' | '.join([e.get('bref', '')] + e.get('sait', [])), [SRC[s]['u'] for s in e.get('sources', []) if s in SRC], e.get('statut'))
L = json.load(open(os.path.join(DATA, 'lieux.json'))); L = L if isinstance(L, list) else list(L.values())
for l in L: ENT['lieu:' + l['id']] = (' | '.join([l.get('nom', ''), l.get('desc', ''), l.get('acces', '') or '']), [SRC[s]['u'] for s in l.get('sources', []) if s in SRC], l.get('statut'))
for d in json.load(open(os.path.join(DATA, 'dossiers.json')))['dossiers']:
    urls = [s[1] if isinstance(s, list) else s.get('url') for s in d.get('sources', [])]
    for i, s in enumerate(d['sections']):
        for j, it in enumerate(s.get('items', [])): ENT[f"dossier:{d['slug']}/{i}/{j}"] = (' | '.join([it.get('t', ''), str(it.get('code', '')), it.get('d', '')]), urls, None)
out = {}; B = collections.defaultdict(collections.Counter)
for k, (txt, urls, st) in ENT.items():
    lot = k.split(':')[0]; v24 = b24.get(k, {}).get('verdict')
    r = {'b24': v24, 'statut': st}
    if v24 in ('recoupé', 'partiel'):
        c = juger(txt, urls); r.update(c)
        nb = c['en_contexte'] + len(c['hors_contexte']) + len(c['absents'])
        r['b25'] = 'chiffres en contexte' if nb and c['en_contexte'] == nb else 'à relire (chiffre hors contexte ou absent)' if c['hors_contexte'] or c['absents'] else 'noms seulement (pas de chiffre)'
    elif v24 in ('sources illisibles', 'non retrouvé'):
        tot, best = ailleurs(txt, set(urls)); r['autres_sources'] = best; r['faits'] = tot
        r['b25'] = 'retrouvé dans une autre source relevée' if best and tot and best[0][1] >= max(1, round(.6 * tot)) else 'partiellement retrouvé ailleurs' if best else 'aucune autre source relevée'
    else: r['b25'] = 'rien à recouper'
    B[lot][r['b25']] += 1; out[k] = r
json.dump({'bilan': {k: dict(v) for k, v in B.items()}, 'detail': out}, open(OUT, 'w'), ensure_ascii=False, indent=1)
for k, v in B.items(): print(k, dict(v))
