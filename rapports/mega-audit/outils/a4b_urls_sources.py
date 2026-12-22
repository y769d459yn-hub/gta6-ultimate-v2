#!/usr/bin/env python3
"""Méga-audit : accessibilité des 1 110 URL de sources internes (GET simple, aucun contournement : 401/403/429 = « accès restreint »).
Usage : python3 a4b_urls_sources.py <sortie>"""
import sys, os, json, urllib.request, concurrent.futures as cf, collections
OUT = sys.argv[1]; U = json.load(open(os.path.join(OUT, 'a4-urls-sources.json')))
def st(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (verification de sources)'}), timeout=25); return u, r.status
    except urllib.error.HTTPError as e: return u, e.code
    except Exception as e: return u, type(e).__name__
with cf.ThreadPoolExecutor(16) as ex: R = dict(ex.map(st, U))
cl = lambda s: 'ok' if s == 200 else 'restreint' if s in (401, 403, 429, 451) else 'introuvable' if s in (404, 410) else 'erreur'
res = {'total': len(R), 'classes': collections.Counter(cl(s) for s in R.values()), 'codes': collections.Counter(str(s) for s in R.values()).most_common(),
       'introuvables': sorted(u for u, s in R.items() if cl(s) == 'introuvable'), 'erreurs': sorted(f'{u} ({s})' for u, s in R.items() if cl(s) == 'erreur'),
       'restreints_par_domaine': collections.Counter(u.split('/')[2] for u, s in R.items() if cl(s) == 'restreint').most_common()}
json.dump(res, open(os.path.join(OUT, 'a4b-urls-sources.json'), 'w'), ensure_ascii=False, indent=1)
print(res['classes'], res['codes'][:8]); print('restreints', res['restreints_par_domaine'][:10]); print('introuvables', len(res['introuvables']), res['introuvables'][:10])
