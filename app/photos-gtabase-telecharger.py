#!/usr/bin/env python3
"""Télécharge les images sources de la sélection app/donnees/photos-gtabase.json (img.gta6-life.com/wiki-photos),
dans le périmètre de l'autorisation obtenue par le propriétaire. Une requête à la fois, avec pause.
Usage : python3 -I app/photos-gtabase-telecharger.py <dossier> ; puis python3 -I app/photos-gtabase.py <dossier> app/photos-gtabase"""
import json, os, subprocess, sys, time
d = sys.argv[1]
sel = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnees', 'photos-gtabase.json'), encoding='utf8'))
ko = []
for t, cle in (('vehicles', 'vehicules'), ('weapons', 'armes')):
    os.makedirs(os.path.join(d, t), exist_ok=True)
    for g in sorted(set(sel[cle].values())):
        f = os.path.join(d, t, g + '.webp')
        if os.path.exists(f): continue
        if subprocess.run(['curl', '-s', '-f', '--max-time', '30', '-o', f, f'https://img.gta6-life.com/wiki-photos/{t}/{g}.webp']).returncode:
            ko.append(g); os.path.exists(f) and os.remove(f)
        time.sleep(0.4)
print(json.dumps({'echecs': ko}))
