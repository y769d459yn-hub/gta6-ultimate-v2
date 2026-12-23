#!/usr/bin/env python3
"""Méga-audit, lot 2 : traçabilité et cohérence interne des données publiées (lecture seule).
Pour chaque rubrique : nombre d'éléments, statut interne (confirmé / à vérifier…), présence de sources, sources inconnues,
contradictions internes simples. Ne valide AUCUNE information : il mesure seulement ce que le dépôt prétend et sur quoi.
Usage : python3 a4_donnees.py <racine> <sortie>"""
import sys, os, json, collections, re
R, OUT = sys.argv[1], sys.argv[2]; J = lambda f: json.load(open(os.path.join(R, 'data', f), encoding='utf8'))
S = J('sources.json'); res = {}
# véhicules (catalogue)
cat = J('catalogue.json'); V = cat['vehicules']; ver = J('verification.json')['vehicules']
res['vehicules'] = {'fiches': len(V), 'statut_presence': collections.Counter((ver.get(v['slug']) or {}).get('statut', 'absent du registre') for v in V).most_common(),
  'sans_source': [v['slug'] for v in V if not v.get('sources')], 'champs_remplis': {k: sum(1 for v in V if v.get(k) not in (None, '', [])) for k in ('prix', 'poids', 'places', 'transmission', 'rapports', 'obtenir', 'inspiration', 'immat', 'emplacements', 'photo')},
  'obtention_inconnue': sum(1 for v in V if not v.get('obtenir'))}
# armes
A = J('armes.json'); res['armes'] = {'modeles': len(A['armes']), 'statut': collections.Counter(a.get('statut') for a in A['armes']).most_common(),
  'variantes': sum(len(a.get('variantes', [])) for a in A['armes']), 'sans_source_existence': [a['id'] for a in A['armes'] if not a.get('sources_existence')],
  'sources_inconnues': sorted({s for a in A['armes'] for s in a.get('sources_existence', []) if s not in S and s not in A.get('sources', [])})}
# missions
M = J('missions.json'); MS = M['missions']
nums = [m.get('num') for m in MS if not m.get('facultative') and m.get('num') is not None]
res['missions'] = {'total': len(MS), 'principales': sum(1 for m in MS if not m.get('facultative')), 'facultatives': sum(1 for m in MS if m.get('facultative')), 'manquables': sum(1 for m in MS if m.get('manquable')),
  'sans_nom_fr': [m['id'] for m in MS if not m.get('nom')], 'sans_etapes': [m['id'] for m in MS if not m.get('etapes')], 'sans_recompense': sum(1 for m in MS if not m.get('recompense')),
  'numeros_dupliques': [n for n, c in collections.Counter(nums).items() if c > 1], 'numeros_manquants': [n for n in range(1, max(nums) + 1) if n not in nums] if nums else [],
  'sans_source': sum(1 for m in MS if not m.get('sources')), 'chapitres': len(M['chapitres'])}
# codes
K = J('codes.json')['codes']
seqs = collections.Counter(tuple(k.get('sequence') or []) for k in K)
res['codes'] = {'total': len(K), 'confirmes': sum(1 for k in K if k.get('confirme')), 'non_confirmes': sum(1 for k in K if not k.get('confirme')),
  'sans_source': [k['id'] for k in K if not k.get('sources')], 'sequences_dupliquees': [(list(s), c) for s, c in seqs.items() if c > 1 and s],
  'sans_xbox': sum(1 for k in K if not k.get('xbox') and not k.get('sequenceXbox')), 'deblocage_incertain': sum(1 for k in K if re.search(r'non établie|divergent|incertain', k.get('deblocage') or '', re.I))}
# glitchs
G = J('glitchs.json')['glitchs']; vj = J('versions-jeu.json')
res['glitchs'] = {'registre': len(G), 'publies': [g['id'] for g in G if g.get('publie')], 'statut': collections.Counter(g.get('statut') for g in G).most_common(), 'derniere_version_jeu': vj[-1]}
# collections
C = J('cartes.json'); res['collections'] = {'collections': len(C['collections']), 'cartes': len(C['cartes']), 'reperes_relies': len(C['reperes']),
  'cartes_sans_repere': sum(1 for c in C['cartes'] if not c.get('repere') and not c.get('x'))}
# astuces
T = J('astuces.json'); res['astuces'] = {'total': len(T), 'statut': collections.Counter(t.get('statut') for t in T).most_common(), 'sans_source': [t['slug'] for t in T if not t.get('sources')]}
# sources : liste unique des URL citées
urls = set()
for k, v in S.items():
    if isinstance(v, dict) and v.get('u'): urls.add(v['u'])
    elif isinstance(v, list):
        for x in v:
            if isinstance(x, str) and x.startswith('http'): urls.add(x)
            elif isinstance(x, dict) and x.get('u'): urls.add(x['u'])
def walk(o):
    if isinstance(o, dict):
        for k, x in o.items():
            if isinstance(x, str) and x.startswith('http') and k in ('u', 'url', 'source', 'lien', 'href'): urls.add(x)
            else: walk(x)
    elif isinstance(o, list):
        for x in o: walk(x)
for f in os.listdir(os.path.join(R, 'data')):
    if f.endswith('.json') and not f.startswith(('lastmod', 'tuiles', 'carte-ogm', 'carte.json', 'photos-empreintes')):
        try: walk(J(f))
        except Exception: pass
res['sources_url_distinctes'] = len(urls)
json.dump(res, open(os.path.join(OUT, 'a4-donnees.json'), 'w'), ensure_ascii=False, indent=1); json.dump(sorted(urls), open(os.path.join(OUT, 'a4-urls-sources.json'), 'w'), indent=0)
for k, v in res.items(): print(k, json.dumps(v, ensure_ascii=False)[:420])
