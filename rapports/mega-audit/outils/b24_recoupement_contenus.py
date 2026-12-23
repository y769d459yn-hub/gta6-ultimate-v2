#!/usr/bin/env python3
"""Méga-audit, lot contenus : recoupement de chaque entrée (astuce, encyclopédie, lieu, élément de dossier) avec le texte
de SES PROPRES sources (pages relevées le 23/12, cache ext/srcs). Faits contrôlés : nombres (prix, quantités, codes) et noms
propres du jeu (noms anglais, noms entre guillemets). Verdict par entrée : recoupé (≥ 80 % des faits retrouvés), partiel,
non retrouvé, sources illisibles, rien à recouper. Les écarts sont à relire à la main : un fait absent n'est pas faux.
Usage : b24... <dossier data> <cache srcs> <sortie json>"""
import json, re, sys, unicodedata, collections, os
DATA, CACHE, OUT = sys.argv[1:4]
idx = json.load(open(os.path.join(CACHE, 'index.json')))
SRC = json.load(open(os.path.join(DATA, 'sources.json')))
def page(u):
    h = idx.get(u); f = os.path.join(CACHE, (h or '') + '.txt')
    if not h or not os.path.exists(f): return None
    code, _, t = open(f).read().partition('\n')
    return t if code == '200' and len(t) > 800 else None
n = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
FR = set('Le La Les Un Une Des Du De Dans Pour Avec Sans Sur Sous Au Aux Et Ou Si Quand Après Avant Il Elle Ils Ce Cette Tu Ton Ta Tes Va Prends Fais Ouvre Termine Lance Utilise Regarde Entre Sors Achète Vends Tape Monte Pas Plus Chaque Tous Toutes Où Comment Pourquoi Quel Quelle Une Non Oui Code Codes Mission Missions Chapitre Carte Jason Lucia GTA Leonida Vice City PS5 Xbox Rockstar'.split())
FRW = set("""le la les un une des du de dans pour avec sans sur sous au aux et ou si quand après avant il elle ce cette tu ton ta tes va prends fais ouvre termine lance utilise regarde entre sors achète vends tape monte pas plus chaque tous toutes où comment pourquoi quel quelle non oui selon maintiens ressors moins personnage personnages appuie garde reviens retourne attends cherche trouve évite rends suis suit parle vole""".split())
def faits(txt):
    F = set()
    for seg in re.split(r'\s*\|\s*', txt):
        for m in re.finditer(r'(?<![\w.,])(\d{1,3}(?:[  ]\d{3})+|\d{2,})(?![\w])', seg):
            v = re.sub(r'[  ]', '', m.group(1))
            if not (len(v) == 4 and v.startswith('20')): F.add(('n', v))
        for m in re.finditer(r'«\s*([^»]{3,60}?)\s*»', seg):
            q = m.group(1)
            if q.isascii() and not set(n2.lower() for n2 in re.findall(r"[A-Za-z']+", q)) & FRW: F.add(('q', q))
        for phrase in re.split(r'(?<=[.!?:;])\s+|^', seg):
            mots = phrase.split()
            for m in re.finditer(r"(?<!^)(?<![.!?] )\b([A-Z][A-Za-z'’&-]+(?: (?:[A-Z0-9][A-Za-z0-9'’&-]*|of|the|de|del|la))*(?: [A-Z0-9][A-Za-z0-9'’&-]*)?)", phrase):
                w = m.group(1).strip()
                if m.start() == 0 or len(w) < 4: continue
                toks = [t for t in w.split() if t[0].isupper()]
                if toks and all(t in FR or t.lower() in FRW for t in toks): continue
                F.add(('p', w))
    return F
def trouve(f, T, TN):
    k, v = f
    if k == 'n': return v in TN['num'] or (len(v) > 3 and (f'{int(v):,}' in TN['raw']))
    return n(v) in TN['norm'] if len(n(v)) >= 4 else True
def texte(urls):
    ps = [p for p in (page(u) for u in urls) if p]
    if not ps: return None
    raw = ' '.join(ps); return {'raw': raw, 'norm': n(raw), 'num': set(re.sub(r'[ ,.  ]', '', x) for x in re.findall(r'\d[\d ,.  ]*\d|\d', raw))}
def juge(txt, urls):
    F = faits(txt)
    if not F: return 'rien à recouper', [], 0
    T = texte(urls)
    if T is None: return 'sources illisibles', sorted(v for _, v in F)[:8], len(F)
    manq = [v for f in F for v in [f[1]] if not trouve(f, T, T)]
    r = 1 - len(manq) / len(F)
    return ('recoupé' if r >= .8 else 'partiel' if r >= .4 else 'non retrouvé'), sorted(manq)[:10], len(F)
res = {}; B = collections.defaultdict(collections.Counter)
def ajoute(lot, cle, txt, urls):
    v, manq, nf = juge(txt, urls); B[lot][v] += 1; res[f'{lot}:{cle}'] = {'verdict': v, 'faits': nf, 'non_retrouves': manq, 'sources_lisibles': sum(1 for u in urls if page(u))}
A = json.load(open(os.path.join(DATA, 'astuces.json'))); A = A.get('astuces', A) if isinstance(A, dict) else A
for a in A:
    t = ' | '.join([a.get('reponse', ''), ' | '.join(a.get('etapes', [])), ' | '.join(a['asavoir']) if isinstance(a.get('asavoir'), list) else str(a.get('asavoir', ''))])
    ajoute('astuce', a['slug'], t, [SRC[s]['u'] for s in a.get('sources', []) if s in SRC])
for e in json.load(open(os.path.join(DATA, 'encyclopedie.json'))):
    ajoute('encyclopedie', e['slug'], ' | '.join([e.get('bref', '')] + e.get('sait', [])), [SRC[s]['u'] for s in e.get('sources', []) if s in SRC])
L = json.load(open(os.path.join(DATA, 'lieux.json'))); L = L if isinstance(L, list) else list(L.values())
for l in L:
    ajoute('lieu', l['id'], ' | '.join([l.get('nom', ''), l.get('desc', ''), l.get('acces', '') or '']), [SRC[s]['u'] for s in l.get('sources', []) if s in SRC])
for d in json.load(open(os.path.join(DATA, 'dossiers.json')))['dossiers']:
    urls = [s[1] if isinstance(s, list) else s.get('url') for s in d.get('sources', [])]
    for i, s in enumerate(d['sections']):
        for j, it in enumerate(s.get('items', [])):
            ajoute('dossier', f"{d['slug']}/{i}/{j}", ' | '.join([it.get('t', ''), str(it.get('code', '')), it.get('d', '')]), urls)
json.dump({'bilan': {k: dict(v) for k, v in B.items()}, 'detail': res}, open(OUT, 'w'), ensure_ascii=False, indent=1)
for k, v in B.items(): print(k, sum(v.values()), dict(v))
