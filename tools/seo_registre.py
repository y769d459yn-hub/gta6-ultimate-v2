#!/usr/bin/env python3
"""Registre des changements SEO (lecture seule du site construit).

Usage : python3 tools/seo_registre.py [docs] [--enregistrer]
- Relève pour chaque page HTML de docs/ : titre, description, H1, canonical, robots, redirection, présence dans le
  plan du site, nombre de mots, et compare à rapports/seo-suivi/registre/etat-pages.json (relevé précédent).
- Affiche les pages dont un de ces éléments a changé (mots : écart de plus de 20 %), les pages ajoutées et retirées.
- --enregistrer : met à jour etat-pages.json et ajoute une ligne datée par changement dans registre.jsonl
  (ce journal permet ensuite de dater toute variation Search Console).
Code de sortie 0 ; n'écrit dans le dépôt qu'avec --enregistrer.
"""
import os, re, sys, json, html, datetime

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = os.path.join(RACINE, 'rapports', 'seo-suivi', 'registre')
ETAT = os.path.join(DOSSIER, 'etat-pages.json')
JOURNAL = os.path.join(DOSSIER, 'registre.jsonl')
CHAMPS = ('titre', 'description', 'h1', 'canonical', 'robots', 'redirection', 'plan')


def releve(docs):
    plan = set()
    f = os.path.join(docs, 'sitemap.xml')
    if os.path.exists(f):
        plan = {re.sub(r'^https?://[^/]+/', '', u) for u in re.findall(r'<loc>([^<]+)</loc>', open(f, encoding='utf-8').read())}
    out = {}
    for dp, _, fn in os.walk(docs):
        for n in fn:
            if not n.endswith('.html'):
                continue
            rel = os.path.relpath(os.path.join(dp, n), docs).replace('\\', '/')
            if rel.startswith(('appli/', 'admin/')):
                continue
            url = rel[:-10] if rel.endswith('index.html') else rel
            s = open(os.path.join(dp, n), encoding='utf-8', errors='ignore').read()
            g = lambda r: (html.unescape(m.group(1)).strip() if (m := re.search(r, s, re.S | re.I)) else '')
            corps = s.split('<body', 1)[-1]
            texte = re.sub(r'<script.*?</script>|<style.*?</style>|<[^>]+>', ' ', corps, flags=re.S)
            out[url] = {
                'titre': g(r'<title>(.*?)</title>'),
                'description': g(r'<meta name="description" content="([^"]*)"'),
                'h1': re.sub(r'<[^>]+>', '', g(r'<h1[^>]*>(.*?)</h1>')),
                'canonical': g(r'<link rel="canonical" href="([^"]*)"'),
                'robots': g(r'<meta name="robots" content="([^"]*)"'),
                'redirection': g(r'http-equiv="refresh" content="([^"]*)"'),
                'plan': url in plan,
                'mots': len(html.unescape(texte).split()),
            }
    return out


def comparer(avant, apres):
    lignes = []
    for u in sorted(set(avant) | set(apres)):
        a, b = avant.get(u), apres.get(u)
        if a is None:
            lignes.append({'page': u, 'changement': 'page ajoutée'})
            continue
        if b is None:
            lignes.append({'page': u, 'changement': 'page retirée'})
            continue
        for k in CHAMPS:
            if a.get(k) != b.get(k):
                lignes.append({'page': u, 'changement': k, 'avant': a.get(k), 'apres': b.get(k)})
        if abs(b['mots'] - a['mots']) > 0.2 * max(a['mots'], 1):
            lignes.append({'page': u, 'changement': 'mots', 'avant': a['mots'], 'apres': b['mots']})
    return lignes


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    docs = args[0] if args else os.path.join(RACINE, 'docs')
    if not os.path.isdir(docs):
        sys.exit(f'{docs} introuvable : lancer d’abord node scripts/build.mjs')
    apres = releve(docs)
    avant = json.load(open(ETAT, encoding='utf-8')) if os.path.exists(ETAT) else None
    if avant is None:
        print(f'Premier relevé : {len(apres)} pages (aucune comparaison).')
        lignes = []
    else:
        lignes = comparer(avant, apres)
        par = {}
        for l in lignes:
            par.setdefault(l['changement'], []).append(l['page'])
        print(f'{len(apres)} pages ; {len(lignes)} changement(s) SEO depuis le relevé précédent.')
        for k, v in sorted(par.items(), key=lambda x: -len(x[1])):
            print(f'  {k} : {len(v)} — ' + ', '.join(v[:8]) + (' …' if len(v) > 8 else ''))
        if len([l for l in lignes if l['changement'] in ('titre', 'description', 'h1')]) > 10:
            print('  ⚠️ Plus de 10 titres, descriptions ou H1 modifiés : contraire au gel des modifications en série (10/12).')
        if any(l['changement'] in ('canonical', 'robots', 'redirection', 'page retirée') for l in lignes):
            print('  ⚠️ Changement de canonical, robots, redirection ou page retirée : à justifier avant publication.')
    if '--enregistrer' in sys.argv:
        os.makedirs(DOSSIER, exist_ok=True)
        jour = datetime.date.today().isoformat()
        with open(JOURNAL, 'a', encoding='utf-8') as f:
            for l in lignes:
                f.write(json.dumps({'date': jour, **l}, ensure_ascii=False) + '\n')
        json.dump(apres, open(ETAT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
        print(f'Relevé enregistré ({jour}).')


if __name__ == '__main__':
    main()
