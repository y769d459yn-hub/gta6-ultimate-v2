// Essai de non-régression : photos indisponibles (hors ligne, média retiré), plusieurs images en échec en même temps.
// Défaut corrigé (intégration 1-9, 02/01/2027) : « Failed to set the 'outerHTML' property on 'Element': This element has no parent node »
// (Pegassi Infernus, « Autour », fiche développée) : deux gestionnaires d'erreur traitaient la même image, le second après son retrait.
// Usage : node essai-photos-ko.cjs <docs | app/www> [largeur hauteur]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const www = path.resolve(root);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(www, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const journal = [], ok = (c, m) => { journal.push((c ? '✓ ' : '✗ ') + m); return c; };
  const c = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: +W < 900, hasTouch: true });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1');
    // observation seule (comportement inchangé) : un remplacement visant une image déjà retirée lève une erreur sous WebKit (iPhone)
    // et sous d'anciens Chromium ; le Chromium de l'essai l'ignore sans bruit, d'où ce compteur indépendant du moteur
    window.__orphelins = 0; const d = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML');
    Object.defineProperty(Element.prototype, 'outerHTML', { configurable: true, get() { return d.get.call(this); }, set(v) { if (!this.parentNode) window.__orphelins++; return d.set.call(this, v); } }); });
  let photos = 0; // toutes les photos et vignettes échouent (les tuiles de la carte restent servies)
  await c.route('**/*', (r) => { const u = r.request().url(); if (!u.startsWith(base)) return r.abort('internetdisconnected'); if (/\.(webp|jpg|jpeg|png)(\?|$)/.test(u) && !/tiles?\//.test(u) && !/icon|logo|favicon/.test(u)) { photos++; return r.abort('failed'); } return r.continue(); });
  const p = await c.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) err.push('console : ' + m.text()); });
  await p.goto(base + 'carte/index.html'); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await p.waitForTimeout(800);
  const ids = await p.evaluate(() => window.__CARTE.atlas.feats().filter((f) => /infernus/i.test((f.nom || f.n || f.t || '') + ' ' + (f.id || '')) && (f.img || f.th)).map((f) => f.id));
  ok(ids.length >= 1, `Pegassi Infernus : ${ids.length} repères avec photo`);
  const att = (ms) => p.waitForTimeout(ms);
  const choisir = (id) => p.evaluate((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id); C.atlas.select(f, { fly: false, s: 0.6 }); C.atlas.flyTo(f.x, f.y, 0.6, 0); }, id);
  const etat = () => p.evaluate(() => { const s = document.querySelector('.acs'); const imgs = [...document.querySelectorAll('img')].filter((i) => i.getClientRects().length && getComputedStyle(i).visibility !== 'hidden' && i.complete && !i.naturalWidth && !/tiles?\//.test(i.src));
    return { ouverte: !!s && !s.hidden, titre: (s && s.querySelector('h2') || {}).textContent || '', picto: !!(s && s.querySelector('.acs-pi, .acs-ph.acs-pi')), casses: imgs.length, zoom: !!(s && s.querySelector('[data-acs-zoom]')) }; });
  // 1. première fiche : photo en échec, puis fiche développée
  await choisir(ids[0]); await att(1200); let e = await etat();
  ok(e.ouverte && /infernus/i.test(e.titre), `fiche ouverte (${e.titre})`);
  ok(e.picto && !e.casses && !e.zoom, `photo indisponible : pictogramme, aucune image cassée, pas de bouton d'agrandissement (${e.casses} cassée(s))`);
  await p.evaluate(() => { const g = document.querySelector('.acs [data-acs-p]'); if (g) g.click(); }); await att(900); e = await etat();
  ok(e.ouverte && e.picto && !e.casses, 'fiche développée : pictogramme, aucune image cassée');
  // 2. « Autour » : la liste de la catégorie affiche de nombreuses vignettes qui échouent toutes en même temps
  const au = await p.$('.acs [data-acs-au]'); if (au) { await au.click(); await att(1500); const au2 = await p.$('.acs [data-acs-au]'); if (au2) await au2.click(); await att(1200); }
  e = await etat(); ok(!!au && e.ouverte && !e.casses, `« Autour » aller-retour : fiche conservée, aucune image cassée`);
  // 3. plusieurs fiches de suite, sans attendre la fin des chargements (échecs simultanés)
  const autres = await p.evaluate(() => window.__CARTE.atlas.feats().filter((f) => f.cat === 'vehicules' && (f.img || f.th)).slice(0, 8).map((f) => f.id));
  for (const id of [...ids.slice(1), ...autres]) { await choisir(id); await att(120); }
  await att(1500); e = await etat(); ok(e.ouverte && e.picto && !e.casses, `${ids.length - 1 + 8} fiches ouvertes coup sur coup : pictogramme, aucune image cassée`);
  // 4. liste des résultats (vignettes) puis retour à une fiche déjà en échec : aucune nouvelle tentative
  const avant = photos; await p.evaluate(() => { const C = window.__CARTE; if (C.openResults) C.openResults(); }); await att(1500);
  await choisir(ids[0]); await att(1000); e = await etat();
  ok(e.ouverte && e.picto && !e.casses, 'retour sur une fiche déjà en échec : pictogramme immédiat');
  ok(photos - avant <= 40, `pas de nouvelles tentatives en boucle (${photos - avant} requêtes de photos pendant la liste et le retour)`);
  const orph = await p.evaluate(() => window.__orphelins);
  ok(!orph, `aucun remplacement d'une image déjà retirée (${orph}) : l'erreur « This element has no parent node » ne peut pas se produire`);
  ok(!err.length, `aucune erreur JavaScript (${err.length}${err.length ? ' : ' + [...new Set(err)].slice(0, 3).join(' | ') : ''})`);
  console.log(journal.join('\n')); const ko = journal.filter((l) => l.startsWith('✗')).length; console.log(ko ? `${ko} échec(s)` : 'tout est conforme');
  await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
