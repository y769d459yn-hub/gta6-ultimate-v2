#!/usr/bin/env python3
"""Test facultatif du prototype local sur Chromium. Requiert Python Playwright et Chromium.
Ne visite aucun site, ne se connecte à aucun compte et n'effectue aucune publication.
"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--url',default='http://127.0.0.1:18743/')
p.add_argument('--chromium',default='/usr/bin/chromium')
p.add_argument('--screens',type=Path)
a=p.parse_args()
if a.url!='http://127.0.0.1:18743/':
    p.error('Le test doit utiliser le serveur local documenté.')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chromium,headless=True)
    ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
    page=ctx.new_page();errors=[];external=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' and 'favicon.ico' not in m.text and '404 (File not found)' not in m.text else None)
    def route(r):
        if r.request.url.startswith(a.url): r.continue_()
        else: external.append(r.request.url);r.abort()
    ctx.route('**/*',route)
    page.goto(a.url)
    assert page.locator('#count-total').inner_text()=='0'
    def section(name): page.get_by_role('button',name=name,exact=True).click()
    def add(title, notes='',done=False,garage=None,capacity=None):
        page.locator('#add').click();page.locator('#entry-title').fill(title);page.locator('#entry-notes').fill(notes)
        if capacity is not None: page.locator('#capacity').fill(str(capacity))
        if done: page.locator('#entry-done').check()
        if garage is not None: page.locator('#entry-garage').select_option(index=garage)
        page.get_by_role('button',name='Enregistrer',exact=True).click()
        assert not page.locator('#editor').is_visible(), page.locator('#editor-msg').inner_text()
    section('Garages');add('Garage de test',capacity=1,done=True)
    section('Véhicules');add('Véhicule personnel','<texte>\nNote fictive',True,garage=1)
    assert page.get_by_text('Garage : Garage de test',exact=True).is_visible()
    assert page.get_by_text('<texte>\nNote fictive',exact=True).is_visible()
    section('Garages');assert page.get_by_text('1 / 1 places occupées',exact=True).is_visible()
    section('Véhicules');page.locator('#add').click();page.locator('#entry-done').check();assert page.locator('#entry-garage option').nth(1).is_disabled();page.locator('#editor [data-close="editor"]').last.click()
    section('Missions');add('Épreuve personnelle');page.locator('#search').fill('epreuve');assert page.get_by_text('Épreuve personnelle',exact=True).is_visible();page.get_by_role('button',name='Terminée',exact=True).click();page.locator('#filter').select_option('pending');assert page.get_by_text('Aucun résultat',exact=True).is_visible();page.locator('#filter').select_option('all');page.locator('#search').fill('')
    assert page.locator('#count-total').inner_text()=='3';assert page.locator('#count-done').inner_text()=='3'
    page.reload();assert page.locator('#count-total').inner_text()=='3';assert page.locator('#count-done').inner_text()=='3'
    page.locator('#open-backup').click();backup=page.locator('#backup-out').input_value();assert len(json.loads(backup)['entries'])==3
    page.locator('#backup-in').fill(backup);page.locator('#import-backup').click();assert 'Aucune nouvelle' in page.locator('#backup-msg').inner_text()
    conflict=json.loads(backup);conflict['entries'][0]['title']='Conflit';page.locator('#backup-in').fill(json.dumps(conflict));page.locator('#import-backup').click();assert 'Conflit' in page.locator('#backup-msg').inner_text();page.locator('#backup [data-close="backup"]').click()
    section('Garages');page.get_by_role('button',name='Supprimer',exact=True).click();page.locator('#remove-confirm').click();section('Véhicules');assert page.get_by_text('Sans garage',exact=True).is_visible();assert page.get_by_text('Véhicule personnel',exact=True).is_visible()
    # Nouveau profil local : restauration autonome exacte de trois entrées.
    newctx=browser.new_context(viewport={'width':390,'height':844});newctx.route('**/*',route);q=newctx.new_page();q.goto(a.url);q.locator('#open-backup').click();q.locator('#backup-in').fill(backup);q.locator('#import-backup').click();assert '3 entrée(s)' in q.locator('#backup-msg').inner_text();q.locator('#backup [data-close="backup"]').click();assert q.locator('#count-total').inner_text()=='3';newctx.close()
    section('Repères')
    page.locator('#map-board').click(position={'x':40,'y':60});assert page.locator('#editor').is_visible()
    page.locator('#entry-title').fill('Repère personnel');page.locator('#entry-x').fill('25');page.locator('#entry-y').fill('75')
    page.get_by_role('button',name='Enregistrer',exact=True).click()
    marker=page.locator('#map-markers button');assert marker.count()==1;assert marker.evaluate("e=>e.style.left")=='25%'
    marker.click();assert page.locator('#map-detail').is_visible();page.locator('#map-detail button').click()
    page.locator('#entry-x').fill('90');page.get_by_role('button',name='Enregistrer',exact=True).click();assert marker.evaluate("e=>e.style.left")=='90%'
    page.get_by_role('button',name='Visité',exact=True).click();page.locator('#filter').select_option('pending');assert marker.count()==0;page.locator('#filter').select_option('all');assert marker.count()==1
    page.reload();section('Repères');assert marker.count()==1
    for width,height in [(320,640),(390,844),(800,1100),(1024,768)]:
        page.set_viewport_size({'width':width,'height':height});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Débordement horizontal : {width}'
        if a.screens:
            a.screens.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(a.screens/f'carnet-{width}.png'),full_page=True)
    assert not errors,errors;assert not external,external
    browser.close();print('Parcours Chromium OK : création, garage plein, filtres, progression, restauration, conflits, suppression sans perte, repères sur grille, 4 formats, aucune requête externe.')
