#!/usr/bin/env python3
"""Méga-audit lot 9 : compare les 61 codes (data/codes.json) aux listes GTABase PS5 et Xbox (pages en cache).
Rapproche par nom anglais ; compare séquence et condition de déblocage. Usage : python3 b6_codes.py <racine> <cache> <sortie.json>"""
import sys, os, re, json, html
R, C, OUT = sys.argv[1:4]; K = json.load(open(os.path.join(R, 'data', 'codes.json')))['codes']
def lire(f):
    t = open(os.path.join(C, f), encoding='utf8', errors='ignore').read(); out = {}
    for b in re.split(r'<div class="gtch-row[^"]*">', t)[1:]:
        n = re.search(r'gtch-name">([^<]*)', b); u = re.search(r'How to unlock:</strong>([^<]*)', b); d = re.search(r'gtch-desc">([^<]*)', b)
        kb = b.split('gtch-keys', 1)[1].split('</div>', 1)[0] if 'gtch-keys' in b else ''; keys = [k.lower() for k in re.findall(r'controller/[^"]*" [^>]*alt="([^"]*)"', kb)]
        if n: out[html.unescape(n.group(1)).strip()] = {'seq': keys, 'deblocage': html.unescape(u.group(1)).strip() if u else None, 'effet': html.unescape(d.group(1)).strip() if d else None}
    return out
P, X = lire('gta-6-cheats-ps5-cheat-codes.html'), lire('gta-6-cheats-xbox-series-xs-cheat-codes.html')
norm = lambda s: re.sub(r'[^a-z0-9]', '', re.sub(r'\bcheat\b', '', s.lower().replace(',', '')))
iP = {norm(k): k for k in P}; tr = {'haut': 'up', 'bas': 'down', 'gauche': 'left', 'droite': 'right'}
res = []
for k in K:
    nk = norm(k.get('nomEn') or ''); g = iP.get(nk) or next((iP[x] for x in iP if nk and (nk in x or x in nk)), None)
    seq = [tr.get(s, s) for s in k.get('sequence') or []]
    r = {'id': k['id'], 'nom': k['nom'], 'nomEn': k.get('nomEn'), 'gtabase': g, 'confirme_interne': k.get('confirme')}
    if g:
        r['sequence_identique_ps5'] = seq == P[g]['seq']; r['sequence_ps5_gtabase'] = P[g]['seq']; r['sequence_xbox_identique_ps5'] = X.get(g, {}).get('seq') == P[g]['seq']
        r['deblocage_gtabase'] = P[g]['deblocage']; r['deblocage_site'] = k.get('deblocage')
    res.append(r)
s = {'codes_site': len(K), 'codes_gtabase_ps5': len(P), 'codes_gtabase_xbox': len(X), 'rapproches': sum(1 for r in res if r['gtabase']),
     'sequence_identique': sum(1 for r in res if r.get('sequence_identique_ps5')), 'sequence_differente': [(r['id'], r['nomEn']) for r in res if r['gtabase'] and not r['sequence_identique_ps5']],
     'non_rapproches': [(r['id'], r['nomEn']) for r in res if not r['gtabase']], 'xbox_differe_ps5': [r['id'] for r in res if r.get('gtabase') and not r['sequence_xbox_identique_ps5']],
     'gtabase_absents_site': sorted(set(P) - {r['gtabase'] for r in res})}
json.dump({'resume': s, 'codes': res}, open(OUT, 'w'), ensure_ascii=False, indent=1); print(json.dumps(s, ensure_ascii=False)[:1500])
