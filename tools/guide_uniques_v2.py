import json, os, html, re, collections
S = '/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad'
OUT = S + '/wt-inv/rapports/vehicules/guide-165'
G = json.load(open(OUT + '/guide-165.json'))
TR = {}
for l in open(S + '/trad-fr.txt'):
    k, v = l.rstrip('\n').split('|', 1); TR[k] = v
gb = json.load(open(S + '/gtabase/tous.json'))
H = json.load(open(S + '/uniques-hors-guide.json'))
ACC = {'clé': 'avec clé', 'sans clé (cloneur de clé)': 'cloneur de clé nécessaire'}
def statut(g):
    if g['conservable'] == 'oui': return 'conduisible et conservable'
    if g['acces']: return 'conduisible mais non conservable'
    return 'statut inconnu'
for i, g in enumerate(G):
    g['emplacement_fr'] = TR.get(f'{i}e'); g['deblocage_fr'] = TR.get(f'{i}d'); g['mission_fr'] = TR.get(f'{i}m')
    g['statut'] = statut(g)
    v = gb.get(g['source'].rstrip('/').split('/')[-1], {})
    if not g['revente'] and v.get('Sell Value'): g['revente'] = v['Sell Value']
    if i == 5: g['frais_enregistrement'] = '70 000 $ (Pay \'n\' Spray, d\'après GTABase)'
    txt = (g['emplacement_fr'] or '') + ' ' + (g['deblocage_fr'] or '')
    cond = []
    if re.search(r"la nuit", txt): cond.append('la nuit seulement (signalé par un membre)')
    if re.search(r"n'apparaît qu'après|qu'après", txt): cond.append('après une quête (signalé par un membre)')
    if re.search(r"pas toujours présent|Si elle est absente|Si la voiture n'y est pas", txt): cond.append('apparition variable')
    if g['mission']: cond.append('récompense de mission')
    g['conditions'] = cond
    g['manquable'] = 'non renseigné'
    g['fiabilite'] = 'GTABase (source reconnue, données relevées en jeu)' + (' ; précisions de membres : indicatif' if 'membre' in txt else '')
json.dump(G, open(OUT + '/guide-165.json', 'w'), ensure_ascii=False, indent=1)
e = html.escape
rows = []
for g in sorted(G, key=lambda x: (x['serie'] or '', x['nom'])):
    rep = g['reperes_carte'][0] if g['reperes_carte'] else ''
    carte = f'<a href="https://gta6facile.fr/carte/?focus={rep}">voir sur la carte</a>' if rep else '<span class="nd">aucun repère</span>'
    base = ' '.join(f'<a href="https://gta6facile.fr/vehicules/{b}/">fiche {e(b)}</a>' for b in g['fiche_modele_base']) or '<span class="nd">pas de fiche du modèle</span>'
    ou = e(g['emplacement_fr'] or 'non renseigné') + (f"<br><small>Déblocage : {e(g['deblocage_fr'])}</small>" if g['deblocage_fr'] and g['deblocage_fr'] != g['emplacement_fr'] else '') + (f"<br><small>Mission : {e(g['mission_fr'])}</small>" if g['mission_fr'] else '')
    prix = ' · '.join(x for x in [f"revente {e(str(g['revente']))} $" if g['revente'] else '', f"enregistrement {e(g['frais_enregistrement'])}" if g['frais_enregistrement'] else ''] if x) or '<span class="nd">non renseignés</span>'
    rows.append(f'''<tr data-serie="{e(g['serie'] or '')}" data-st="{e(g['statut'])}" data-carte="{'1' if rep else '0'}" data-id="{e(rep)}" data-q="{e((g['nom']+' '+g['fabricant']+' '+g['modele_base']).lower())}">
<td><input type="checkbox" aria-label="Trouvé" {'disabled' if not rep else ''}></td>
<td><img src="photos/{e(g['image'].rsplit('/',1)[1].rsplit('.',1)[0])}.webp" alt="" loading="lazy" width="160" height="90"><b>{e(g['fabricant'])} {e(g['nom'])}</b><br><small>{e(g['classe'])} · base {e(g['modele_base'])} · série {e(g['serie'] or '—')}</small></td>
<td data-l="Où">{ou}</td>
<td data-l="Statut">{e(g['statut'])}<br><small>{e(ACC.get(g['acces'], g['acces'] or 'accès non renseigné'))}{' · traceur ' + e(g['traceur']) if g['traceur'] else ''}</small>{'<br><small>' + e(', '.join(g['conditions'])) + '</small>' if g['conditions'] else ''}</td>
<td data-l="Prix">{prix}</td>
<td>{base}<br>{carte}</td>
<td><small>{e(g['fiabilite'])}</small></td></tr>''')
hrows = []
for cat, L in H.items():
    if cat.startswith('modèle de série'): continue
    for rid, nom, sel in L:
        hrows.append(f'<tr><td>{e(nom)}</td><td>{e(sel or "")}</td><td>{e(cat)}</td><td><a href="https://gta6facile.fr/carte/?focus={rid}">carte</a></td></tr>')
stc = collections.Counter(g['statut'] for g in G)
series = sorted({g['serie'] for g in G if g['serie']})
page = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Guide des véhicules uniques (prototype v2)</title>
<style>
:root{{--bg:#fff;--fg:#14141a;--mut:#666;--line:#e4e4ea;--acc:#d6336c}}
@media (prefers-color-scheme:dark){{:root{{--bg:#111116;--fg:#eee;--mut:#999;--line:#2a2a33}}}}
body{{margin:0;font:15px/1.45 system-ui,sans-serif;background:var(--bg);color:var(--fg)}}
main{{max-width:1200px;margin:auto;padding:16px}} h1{{font-size:1.5rem;margin:.2em 0}} h2{{font-size:1.2rem;margin-top:2em}}
.bar{{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:1}}
input[type=search],select{{font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg)}}
input[type=search]{{flex:1 1 220px}} .prog{{font-weight:600}}
table{{width:100%;border-collapse:collapse}} th,td{{text-align:left;padding:8px;border-bottom:1px solid var(--line);vertical-align:top}}
th{{font-size:.8rem;color:var(--mut);text-transform:uppercase}} small,.nd{{color:var(--mut)}} a{{color:var(--acc)}}
td img{{display:block;width:160px;height:90px;object-fit:cover;border-radius:6px;margin-bottom:4px;background:var(--line)}}
.note{{background:#fff4e5;color:#5c3b00;padding:10px;border-radius:8px}}
@media (max-width:760px){{thead{{display:none}} tr{{display:block;border-bottom:1px solid var(--line);padding:8px 0}} td{{display:block;border:0;padding:2px 0}} td:first-child{{float:right}} td img{{width:100%;height:auto;aspect-ratio:16/9}} td[data-l]::before{{content:attr(data-l) ' : ';color:var(--mut);font-size:.85em}} .bar select{{flex:1 1 45%}}}}
</style></head><body><main>
<h1>Véhicules uniques : guide et progression</h1>
<p class="note">Prototype interne v2 (11/12), non publié pendant le gel SEO. Source principale : GTABase (source reconnue, données relevées en jeu) ; les précisions attribuées à « un membre » restent indicatives. Noms de lieux officiels conservés en anglais. Photos : GTABase (vignettes 400 px, crédit GTABase). Statuts : {', '.join(f'{k} {v}' for k, v in stc.items())}. Prix de revente et frais d'enregistrement : rarement publiés, laissés « non renseignés » plutôt qu'estimés. Cases synchronisées avec la carte et le garage (« lg:carte-trouves »).</p>
<div class="bar"><input type="search" id="q" placeholder="Rechercher un véhicule…">
<select id="serie"><option value="">Toutes les séries</option>{''.join(f'<option>{e(s)}</option>' for s in series)}</select>
<select id="st"><option value="">Tous les statuts</option>{''.join(f'<option>{e(s)}</option>' for s in ['conduisible et conservable','conduisible mais non conservable','temporaire de mission','uniquement décoratif','statut inconnu'])}</select>
<select id="vu"><option value="">Tous</option><option value="0">À trouver</option><option value="1">Trouvés</option></select>
<span class="prog" id="prog"></span></div>
<table><thead><tr><th></th><th>Véhicule</th><th>Emplacement / déblocage</th><th>Statut</th><th>Prix</th><th>Liens</th><th>Fiabilité</th></tr></thead>
<tbody id="tb">{''.join(rows)}</tbody></table>
<h2>Autres véhicules uniques repérés sur la carte ({len(hrows)})</h2>
<p><small>Repères « véhicule remarquable » de la carte communautaire absents du guide GTABase. Une seule source = indicatif ; recoupés par Game8 = deux sources. Aucune fiche créée.</small></p>
<table><thead><tr><th>Nom sur la carte</th><th>Modèle</th><th>Fiabilité</th><th></th></tr></thead><tbody>{''.join(hrows)}</tbody></table></main>
<script>
const K='lg:carte-trouves';let T=[];try{{T=JSON.parse(localStorage.getItem(K)||'[]')}}catch(e){{}}if(!Array.isArray(T))T=[];
const R=[...document.querySelectorAll('#tb tr')];
function save(){{try{{localStorage.setItem(K,JSON.stringify(T))}}catch(e){{}}}}
R.forEach(r=>{{const c=r.querySelector('input'),id=r.dataset.id;if(id&&T.includes(id))c.checked=true;
c.addEventListener('change',()=>{{T=T.filter(x=>x!==id);if(c.checked)T.push(id);save();f()}})}});
function f(){{const q=document.getElementById('q').value.toLowerCase(),s=serie.value,g=st.value,v=vu.value;let n=0,t=0,ok=0;
R.forEach(r=>{{const done=r.querySelector('input').checked;const show=(!q||r.dataset.q.includes(q))&&(!s||r.dataset.serie===s)&&(!g||r.dataset.st===g)&&(!v||(v==='1')===done);
r.hidden=!show;if(show)n++;if(r.dataset.carte==='1'){{t++;if(done)ok++}}}});
prog.textContent=n+' affichés · '+ok+' / '+t+' trouvés'}}
['q','serie','st','vu'].forEach(i=>document.getElementById(i).addEventListener('input',f));f();
</script></body></html>'''
open(OUT + '/index.html', 'w').write(page)
json.dump(H, open(OUT + '/uniques-hors-guide.json', 'w'), ensure_ascii=False, indent=1)
print(stc, len(hrows))
