#!/usr/bin/env python3
"""Bilan du test SEO des 10 fiches (data/seo-test.json) à partir d'un export Search Console « Performances ».

Usage : python3 tools/seo_test_bilan.py <export.xlsx> [--jours N]
- Export simple (une période) ou export « Comparer » (deux périodes : colonnes « … période précédente » / « … 7 derniers jours » etc.).
- Lit l'onglet Pages, regroupe les 10 fiches test et les 10 témoins, et compare à
  rapports/seo-suivi/test-10-fiches/reference-2026-12-10.json (performances avant modification).
- --jours N : durée de la période exportée, pour ramener les impressions par jour (comparaison juste entre fenêtres).
Lecture seule : n'écrit rien. Rappels : écarter les 2-3 derniers jours (données Search Console provisoires),
compter J+7/J+14/J+28 depuis la date de réexploration de chaque fiche (inspection d'URL), et ne conclure
qu'avec un écart net et durable entre groupes, pas sur une fluctuation d'un jour.
"""
import json, sys, os, statistics
try:
    import openpyxl
except ImportError:
    sys.exit("openpyxl requis : pip install openpyxl")

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEST = json.load(open(os.path.join(RACINE, 'data', 'seo-test.json'), encoding='utf-8'))
REF = json.load(open(os.path.join(RACINE, 'rapports', 'seo-suivi', 'test-10-fiches', 'reference-2026-12-10.json'), encoding='utf-8'))


def lire(fichier):
    wb = openpyxl.load_workbook(fichier, read_only=True)
    ws = next(w for w in wb.worksheets if w.title.startswith('Pages'))
    lignes = list(ws.iter_rows(values_only=True))
    entete = [str(c or '') for c in lignes[0]]
    # colonnes : en mode Comparer, chaque mesure apparaît deux fois (période récente puis précédente, selon l'ordre de l'export)
    cols = {}
    for i, h in enumerate(entete[1:], 1):
        mesure = next((m for m in ('Clics', 'Impressions', 'CTR', 'Position') if h.startswith(m)), None)
        if mesure:
            cols.setdefault(mesure, []).append((i, h))
    periodes = max(len(v) for v in cols.values())
    res = []
    for p in range(periodes):
        d = {}
        for l in lignes[1:]:
            slug = str(l[0]).rstrip('/').split('/vehicules/')[-1] if '/vehicules/' in str(l[0]) else None
            if not slug:
                continue
            g = lambda m: (l[cols[m][p][0]] if p < len(cols[m]) else None) or 0
            d[slug] = {'clics': float(g('Clics')), 'impressions': float(g('Impressions')), 'position': float(g('Position') or 0)}
        res.append((' / '.join(h for m in ('Clics',) for _, h in cols[m][p:p + 1]) or 'période', d))
    return res


def groupe(d, slugs):
    c = sum(d.get(s, {}).get('clics', 0) for s in slugs)
    i = sum(d.get(s, {}).get('impressions', 0) for s in slugs)
    p = sum(d.get(s, {}).get('impressions', 0) * d.get(s, {}).get('position', 0) for s in slugs) / i if i else None
    return c, i, p


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    jours = int(sys.argv[sys.argv.index('--jours') + 1]) if '--jours' in sys.argv else None
    print('Référence (avant modification, 23/11-04/12, 12 jours) :')
    for g in ('test', 'temoins'):
        r = REF['groupes'][g]['avant']
        print(f"  {g:8} clics {r['clics']:>5.0f}  impressions {r['impressions']:>6.0f} ({r['impressions'] / 12:.0f}/jour)  position {r['position']}")
    for nom, d in lire(sys.argv[1]):
        print(f'\nExport, {nom} :')
        for g in ('test', 'temoins'):
            c, i, p = groupe(d, TEST[g])
            parjour = f' ({i / jours:.0f}/jour)' if jours else ''
            print(f"  {g:8} clics {c:>5.0f}  impressions {i:>6.0f}{parjour}  position {p:.2f}" if p else f"  {g:8} aucune impression")
        if jours:
            # comparaison robuste : variation par fiche (impressions par jour, position), médiane par groupe,
            # puis sans les 3 fiches test les plus vues (Dubsta, Manchez, Tailgater S), sans équivalent chez les témoins
            grandes = set(sorted(TEST['test'], key=lambda s: -REF['fiches'][s]['avant']['impressions'])[:3])
            for titre, exclure in (('Médiane par fiche', set()), ('Médiane sans les 3 fiches test les plus vues', grandes)):
                print(f'  {titre} :')
                for g in ('test', 'temoins'):
                    ratios, dpos = [], []
                    for s in TEST[g]:
                        if s in exclure:
                            continue
                        ref, x = REF['fiches'][s]['avant'], d.get(s)
                        ratios.append(((x['impressions'] / jours) if x else 0) / (ref['impressions'] / 12) if ref['impressions'] else 0)
                        if x and x['position']:
                            dpos.append(x['position'] - ref['position'])
                    print(f"    {g:8} impressions/jour = {statistics.median(ratios):.2f} × la référence ; écart de position médian {statistics.median(dpos):+.1f} ({len(dpos)} fiches avec impressions)" if dpos else f"    {g:8} impressions/jour = {statistics.median(ratios):.2f} × la référence ; aucune position")
        print('  Détail :')
        for g in ('test', 'temoins'):
            for s in TEST[g]:
                x = d.get(s)
                ref = REF['fiches'][s]['avant']
                print(f"    {g[:4]} {s:32} " + (f"{x['clics']:>3.0f} c {x['impressions']:>5.0f} i pos {x['position']:>5.1f}" if x else '  — absente de l’export') + f"   (réf. pos {ref['position']})")
    print('\nLecture : un effet du test se juge sur l’écart de position et d’impressions par jour ENTRE les deux groupes,'
          ' sur des fenêtres de même durée, pas sur l’évolution d’un seul groupe (la tendance générale du site touche les deux).')


if __name__ == '__main__':
    main()
