#!/usr/bin/env python3
"""Méga-audit lot 6 : pages missions GTA 6 de GTABase (cache local, 1 requête / 2 s). Extrait type, chapitre, numéro, personnage, donneur, récompense.
Usage : python3 b4_gtabase_missions.py <cache> <sortie.json>"""
import sys, os, re, html, json, time, urllib.request
C, OUT = sys.argv[1:3]; res = {}
def lab(x, k): m = re.search(r'\|' + re.escape(k) + r'\|([^|]+)', x); return m.group(1).strip() if m else None
for s in open(os.path.join(C, 'slugs.txt')).read().split():
    f = os.path.join(C, s + '.html')
    if not os.path.exists(f):
        try: t = urllib.request.urlopen(urllib.request.Request('https://www.gtabase.com/gta-6/missions/' + s, headers={'User-Agent': 'Mozilla/5.0 (audit de fiabilite, lecture seule)'}), timeout=30).read().decode('utf8', 'ignore')
        except Exception: t = ''
        open(f, 'w').write(t); time.sleep(2)
    t = open(f, encoding='utf8', errors='ignore').read()
    if not t: res[s] = {'erreur': 1}; continue
    x = html.unescape(re.sub(r'<[^>]+>', '|', re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S))); x = '|' + re.sub(r'\s*\|[\s|]*', '|', x)
    res[s] = {k: lab(x, l) for k, l in [('numero', 'Mission Number'), ('type', 'Mission Type'), ('chapitre', 'Chapter'), ('personnage', 'Playable Character'), ('donneur', 'Mission Giver'), ('recompense', 'Reward'), ('requis_100', 'Required for 100%'), ('lieu', 'Location')]}
    res[s]['titre'] = (re.search(r'<title>([^<|]*)', t) or [None, ''])[1].strip()
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1); print(len(res))
