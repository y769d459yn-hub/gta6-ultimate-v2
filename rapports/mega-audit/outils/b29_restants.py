#!/usr/bin/env python3
"""Lot 29 : les 146 entrées restantes (partielles, à relire, non confirmées). Pour chaque fait non retrouvé dans les sources
citées, recherche dans tout le corpus relevé (même contexte : ancre de la phrase à moins de 250 caractères), puis contrôle de
présentation : un fait encore introuvable doit être dans une entrée de statut « à vérifier »/« provisoire » ou accompagné d'une
réserve dans la même phrase. Usage : b29 <data> <cache> <extra> <b24> <b25> <sortie>"""
import json, re, sys, os, collections
sys.argv_ = sys.argv[:]
DATA, CACHE, EXTRA, B24, B25, OUT29 = sys.argv[1:7]
sys.argv = [sys.argv[0], DATA, CACHE, EXTRA, B24, '/dev/null']
src = open(os.path.join(os.path.dirname(__file__), 'b25_contexte.py')).read().split('b24 = json.load(open(B24))')[0]
exec(compile(src, 'b25', 'exec'))
b24 = json.load(open(B24))['detail']; b25 = json.load(open(B25))['detail']
CAT = {'chiffres en contexte': 'c', 'retrouvé dans une autre source relevée': 'c', 'noms seulement (pas de chiffre)': 'p', 'partiellement retrouvé ailleurs': 'p', 'à relire (chiffre hors contexte ou absent)': 'r', 'aucune autre source relevée': 'n', 'rien à recouper': 'z'}
RESERVE = re.compile(r"confirm|vérifi|selon|signal|d'après|rapport|indicatif|environ|probabl|semble|peut-être|non recoupé|non officiel|à revérifier|joueurs|guides|incertain|varie|variable|non prouvé|rumeur|exemple", re.I)
FRMOTS = set("""pas ton ta tes son sa ses mon ma mes nos vos leur avant après chaque quand selon sinon puis ensuite alors aussi encore jamais toujours ici partout nord sud est ouest centre droite gauche haut bas rond croix carré triangle maintenir appuyer appuie""".split())
ENT = {}
A = json.load(open(os.path.join(DATA, 'astuces.json'))); A = A.get('astuces', A) if isinstance(A, dict) else A
for a in A: ENT['astuce:' + a['slug']] = (a, [a.get('reponse', '')] + a.get('etapes', []) + (a['asavoir'] if isinstance(a.get('asavoir'), list) else [str(a.get('asavoir', ''))]), [SRC[s]['u'] for s in a.get('sources', []) if s in SRC], a.get('statut'))
for e in json.load(open(os.path.join(DATA, 'encyclopedie.json'))): ENT['encyclopedie:' + e['slug']] = (e, [e.get('bref', '')] + e.get('sait', []), [SRC[s]['u'] for s in e.get('sources', []) if s in SRC], e.get('statut'))
L = json.load(open(os.path.join(DATA, 'lieux.json'))); L = L if isinstance(L, list) else list(L.values())
for l in L: ENT['lieu:' + l['id']] = (l, [l.get('desc', ''), l.get('acces', '') or ''], [SRC[s]['u'] for s in l.get('sources', []) if s in SRC], l.get('statut'))
for d in json.load(open(os.path.join(DATA, 'dossiers.json')))['dossiers']:
    urls = [s[1] if isinstance(s, list) else s.get('url') for s in d.get('sources', [])]
    for i, s in enumerate(d['sections']):
        for j, it in enumerate(s.get('items', [])): ENT[f"dossier:{d['slug']}/{i}/{j}"] = (it, [it.get('t', '') + ' ' + str(it.get('code', '')), it.get('d', '')], urls, None)
def trouve_partout(v, anc):
    return [re.sub(r'^https?://(www\\.)?([^/]+).*', r'\\2', u) for u, t in CORPUS.items() if contexte(v, anc, t)][:3]
def nom_partout(a):
    k = n(a); return [re.sub(r'^https?://(www\\.)?([^/]+).*', r'\\2', u) for u, t in NORM.items() if k in t][:3]
res = {}; B = collections.Counter(); P = collections.Counter()
for k, (obj, champs, urls, st) in ENT.items():
    c = CAT.get(b25.get(k, {}).get('b25'))
    if b24.get(k, {}).get('verdict') == 'recoupé' or c in ('c', 'z', None): continue
    T = [CORPUS[u] for u in urls if u in CORPUS]
    manq = []
    for ph in [p for ch in champs for p in phrases(ch)]:
        anc = ancres(ph)
        for v in nombres(ph):
            if anc and any(contexte(v, anc, t) for t in T): continue
            if not anc and any(v in t for t in T): continue
            ail = trouve_partout(v, anc) if anc else []
            manq.append({'fait': v, 'ancre': anc[:1], 'ailleurs': ail, 'phrase': ph[:160], 'reserve': bool(RESERVE.search(ph))})
        for a in anc:
            if a.lower() in FRMOTS or not re.search(r'[A-Z].*[a-z]', a): continue
            if any(n(a) in n(t) for t in T): continue
            ail = nom_partout(a)
            manq.append({'fait': a, 'ancre': [], 'ailleurs': ail, 'phrase': ph[:160], 'reserve': bool(RESERVE.search(ph))})
    introuv = [m for m in manq if not m['ailleurs']]
    prudent_statut = st in ('a-verifier', 'provisoire')
    if not manq: v = 'confirmé après approfondissement'
    elif not introuv: v = 'confirmé par une autre source relevée'
    elif all(m['reserve'] for m in introuv) or prudent_statut: v = 'non confirmé, présenté avec réserve'
    else: v = 'non confirmé, présenté comme certain'
    B[v] += 1; P[(k.split(':')[0], v)] += 1
    res[k] = {'avant': c, 'statut': st, 'verdict': v, 'introuvables': introuv[:6], 'retrouves_ailleurs': [m for m in manq if m['ailleurs']][:4]}
json.dump({'bilan': dict(B), 'par_lot': {f'{a} / {b}': x for (a, b), x in sorted(P.items())}, 'detail': res}, open(OUT29, "w"), ensure_ascii=False, indent=1)
print(len(res), dict(B)); [print(' ', a, '/', b, x) for (a, b), x in sorted(P.items())]
