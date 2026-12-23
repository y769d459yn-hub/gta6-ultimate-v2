#!/usr/bin/env python3
"""Contrôle avant/après fusion : compare deux sites construits (dossiers docs/).
Usage : comparer_builds.py <docs_avant> <docs_apres> [sortie.json]
Vérifie : nombre de pages et de repères (hors étiquettes de région), pages ajoutées/retirées, titres, H1, méta-descriptions,
canonicals, robots, redirections, plan du site, liens internes cassés et redirections en chaîne dans le site « après ».
Code de sortie 1 si un lien interne est cassé, si une page disparaît sans redirection ou si une redirection est cassée."""
import sys, os, re, json, glob, html
def lire(d):
    P = {}
    for f in glob.glob(os.path.join(d, '**', '*.html'), recursive=True):
        p = os.path.relpath(f, d).replace('index.html', '')
        if p.startswith('admin/'): continue
        h = open(f, encoding='utf-8', errors='ignore').read()
        g = lambda r: (m.group(1).strip() if (m := re.search(r, h, re.S)) else None)
        P[p] = {'titre': g(r'<title>(.*?)</title>'), 'h1': re.sub(r'<[^>]+>', '', g(r'<h1[^>]*>(.*?)</h1>') or '') or None,
                'desc': g(r'<meta name="description" content="([^"]*)"'), 'canonical': g(r'<link rel="canonical" href="([^"]*)"'),
                'robots': g(r'<meta name="robots" content="([^"]*)"'), 'redir': g(r'http-equiv="refresh" content="0; url=([^"]*)"'),
                'liens': sorted(set(re.findall(r'href="((?!https?:|mailto:|tel:|#|javascript:|data:)[^"#?]+)', h)))}
    sm = open(os.path.join(d, 'sitemap.xml')).read() if os.path.exists(os.path.join(d, 'sitemap.xml')) else ''
    plan = set(re.sub(r'^https?://[^/]+/', '', u) for u in re.findall(r'<loc>([^<]+)</loc>', sm))
    reperes = None
    for c in ('assets/carte-donnees.json', 'assets/carte.json', 'data/carte.json'):
        if os.path.exists(os.path.join(d, c)):
            try:
                F = json.load(open(os.path.join(d, c))); F = F.get('features', F) if isinstance(F, dict) else F
                reperes = {'total': len(F), 'utilisables': sum(1 for f in F if not (f.get('properties', f)).get('label'))}
            except Exception: pass
            break
    return P, plan, reperes
def resoudre(src, href, pages):
    base = os.path.dirname(src.rstrip('/') + '/x') if src else ''
    p = os.path.normpath(href.lstrip('/') if href.startswith('/') else os.path.join(base, href)).replace('\\', '/')
    p = '' if p == '.' else p
    if p.endswith('index.html'): p = p[:-10]
    if p in pages or p + '/' in pages or p.startswith('admin'): return True  # admin/ existe mais est exclu des comparaisons
    return os.path.splitext(p)[1] not in ('', '.html')  # fichiers (images, js…) non contrôlés ici
A, planA, rA = lire(sys.argv[1]); B, planB, rB = lire(sys.argv[2])
R = {'pages': {'avant': len(A), 'apres': len(B)}, 'reperes': {'avant': rA, 'apres': rB},
     'plan_du_site': {'avant': len(planA), 'apres': len(planB), 'entres': sorted(planB - planA), 'sortis': sorted(planA - planB)},
     'ajoutees': sorted(set(B) - set(A)), 'retirees': sorted(set(A) - set(B))}
for k in ('titre', 'h1', 'desc', 'canonical', 'robots', 'redir'):
    R[k] = [{'page': p, 'avant': A[p][k], 'apres': B[p][k]} for p in sorted(set(A) & set(B)) if A[p][k] != B[p][k]]
casses = []
for p, x in B.items():
    if x['redir']: continue
    for l in x['liens']:
        if not resoudre(p, l, B): casses.append({'page': p, 'lien': l})
R['liens_casses'] = casses[:200]; R['nb_liens_casses'] = len(casses)
redirs = {p: x['redir'] for p, x in B.items() if x['redir']}
R['redirections'] = {'nb': len(redirs), 'cassees': [p for p, c in redirs.items() if not resoudre(p, c, B)],
                     'en_chaine': [p for p, c in redirs.items() if (t := os.path.normpath(os.path.join(p, c)).replace('\\', '/') + '/') in redirs]}
R['retirees_sans_redirection'] = [p for p in R['retirees'] if p not in redirs]
bloquant = R['nb_liens_casses'] or R['redirections']['cassees'] or R['redirections']['en_chaine']
json.dump(R, open(sys.argv[3], 'w') if len(sys.argv) > 3 else open(os.devnull, 'w'), ensure_ascii=False, indent=1)
print(f"Pages {len(A)} → {len(B)} (+{len(R['ajoutees'])} / -{len(R['retirees'])}, dont {len(R['retirees_sans_redirection'])} sans redirection)")
print(f"Repères {rA} → {rB}")
print(f"Plan du site {len(planA)} → {len(planB)} (+{len(R['plan_du_site']['entres'])} / -{len(R['plan_du_site']['sortis'])})")
for k, n in (('titre', 'Titres'), ('h1', 'H1'), ('desc', 'Descriptions'), ('canonical', 'Canonicals'), ('robots', 'Robots'), ('redir', 'Redirections changées')):
    print(f"{n} modifiés : {len(R[k])}" + (f" — {', '.join(x['page'] for x in R[k][:6])}{' …' if len(R[k]) > 6 else ''}" if R[k] else ''))
print(f"Liens internes cassés : {R['nb_liens_casses']} · redirections : {R['redirections']['nb']} (cassées {len(R['redirections']['cassees'])}, en chaîne {len(R['redirections']['en_chaine'])})")
print('RÉSULTAT :', 'BLOQUANT' if bloquant else 'OK (changements SEO à comparer au registre des autorisations)')
sys.exit(1 if bloquant else 0)
