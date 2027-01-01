#!/usr/bin/env python3
"""Priorité photographique des repères de la carte (lot 6.1, décision du propriétaire du 01/01/2027).

Une photo n'est pas imposée à chaque repère : le niveau dépend de la difficulté réelle de localisation, calculée
uniquement à partir des données publiées (catégorie, sous-type, précision de la position, texte de la fiche).
Chaque repère reçoit une justification lisible qui cite les critères utilisés ; aucune information n'est ajoutée.

  P1 — photo indispensable : objet à trouver dont ni la position (pas « exacte ») ni le texte (aucun repère spatial
       précis) ne suffisent ; ou accès difficile signalé par le texte (toit, étage, sous-sol, intérieur, caché…) sans
       indication précise de l'accès.
  P2 — photo utile : objet à trouver localisé en partie (position exacte sans texte précis, ou texte précis sans
       position exacte) ; ou lieu facile à reconnaître mais dont le texte signale un accès difficile.
  P3 — pictogramme suffisant : lieu reconnaissable à son enseigne ou à son signal en jeu (commerces, services,
       propriétés, activités, départs de mission, magasins et banques à braquer) sans accès difficile signalé ; ou objet
       parfaitement identifiable (position exacte et texte précis).

Usage : python3 tools/carte_priorite_photo.py <app/www> <visibles.json> <dossier de sortie>
Sorties : priorite-photo.csv (un repère par ligne) et priorite-photo.json (totaux).
"""
import csv, json, os, re, sys, collections

www, visf, out = sys.argv[1:4]
D = json.load(open(os.path.join(www, 'data', 'carte.json'), encoding='utf8'))['features']
vis = set(json.load(open(visf, encoding='utf8'))['visibles'])
os.makedirs(out, exist_ok=True)

# lieux reconnaissables sur place (enseigne, bâtiment, signal de départ) : le pictogramme suffit par défaut
LIEUX_CATS = {'commerces', 'services', 'proprietes', 'activites', 'missions'}
LIEUX_SOUS = {'Magasin à braquer', 'Banque', 'Armurerie', 'Labo Kitty Litter'}
ACCES = re.compile(r"\b(toit|toits|étage|étages|sous-sol|souterrain|égouts?|intérieur|à l'intérieur|dans le bâtiment|caché|cachée|derrière|grotte|tunnel|cave|grenier|mezzanine|passage|ruelle|sous le pont|sous l'eau|immergé|fond de l'eau|épave)\b", re.I)
SPATIAL = re.compile(r"\b(près|à côté|contre|sur le|sur la|sur un|sur une|sous le|sous la|derrière|devant|en face|entre|au bord|au pied|au fond|au bout|au coin|dans le|dans la|dans un|dans une|à l'étage|au sommet|à l'entrée|parking|quai|ponton|jetée|toit)\b", re.I)

def texte(p):
    return ' '.join(str(p.get(k) or '') for k in ('ind', 'desc', 'acces')).strip()

def niveau(p):
    t = texte(p); exacte = p.get('precision') == 'exacte'
    precis = len(t) >= 30 and bool(SPATIAL.search(t)); acces = ACCES.search(t)
    lieu = p['cat'] in LIEUX_CATS or p.get('sous') in LIEUX_SOUS
    crit = [f"catégorie {p['cat']} / {p.get('sous')}", 'lieu reconnaissable' if lieu else 'objet à trouver',
            'position exacte' if exacte else f"position : {p.get('precision') or 'inconnue'}",
            'texte avec repère spatial' if precis else ('texte sans repère spatial' if t else 'aucun texte')]
    if acces: crit.append(f"accès signalé : « {acces.group(0)} »")
    if lieu:
        if acces and not precis: return 'P1', crit
        return ('P2' if acces else 'P3'), crit
    if exacte and precis: return 'P3', crit
    if exacte or precis: return ('P1' if acces and not precis else 'P2'), crit
    return 'P1', crit

lignes, tot = [], collections.Counter()
for f in D:
    p = f['properties']
    if p.get('label') or p['id'] not in vis: continue
    if p.get('img'):
        tot['avec image intégrée'] += 1; continue
    n, crit = niveau(p)
    tot[n] += 1; tot[f"{n}:{p['cat']}"] += 1
    lignes.append({'id': p['id'], 'nom': p.get('nom', ''), 'categorie': p['cat'], 'sous_type': p.get('sous', ''), 'precision': p.get('precision', ''),
                   'capture_externe_non_reprise': 'oui' if p.get('ph') else 'non', 'priorite_photo': n, 'justification': ' ; '.join(crit), 'texte_actuel': texte(p)[:160]})
lignes.sort(key=lambda r: (r['priorite_photo'], r['categorie'], r['sous_type'], r['id']))
with open(os.path.join(out, 'priorite-photo.csv'), 'w', newline='', encoding='utf-8-sig') as fh:
    w = csv.DictWriter(fh, fieldnames=list(lignes[0]), delimiter=';'); w.writeheader(); w.writerows(lignes)
json.dump({'regles': __doc__.strip(), 'totaux': dict(sorted(tot.items()))}, open(os.path.join(out, 'priorite-photo.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print({k: v for k, v in tot.items() if ':' not in k})
