// Essai de non-régression : recherche de la carte, sélection d'un résultat, fermeture et validation au clavier (02/01/2027).
// Défaut corrigé : après la sélection, fermer() rendait le focus au champ de recherche ; ce focus relançait la recherche
// (liste rouverte au-dessus de la fiche) et masquait la fiche ouverte. Reproduit avec « SAW », « cofre », « caisse jaun ».
// Usage : node app/scripts-ci/essai-recherche-focus.cjs <app/www | docs> [largeur hauteur]
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(path.resolve(root), p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: +W < 900, hasTouch: true });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message));
  let ko = 0; const ok = (v, m) => { if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); }; const att = (ms) => p.waitForTimeout(ms);
  await p.goto(base + 'carte/index.html'); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await att(1500);
  const etat = () => p.evaluate(() => { const s = document.querySelector('.acs'), l = document.querySelector('.l4'), q = document.querySelector('#atp-q');
    const vis = (e) => !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    return { fiche: vis(s) && !!s.querySelector('h2'), titre: s && s.querySelector('h2') ? s.querySelector('h2').textContent.trim() : '', rech: vis(l) && (l.dataset.vue === 'rech' || !!l.querySelector('[data-l4-go]')), focusQ: document.activeElement === q, q: q.value, choisi: window.__CARTE.state.choisi && window.__CARTE.state.choisi.id }; });
  const vider = async () => { await p.evaluate(() => { const x = document.querySelector('[data-q-x]'); if (x && !x.hidden) x.click(); const q = document.querySelector('#atp-q'); q.blur(); }); await att(500); };
  for (const q of ['SAW', 'cofre', 'caisse jaun']) {
    // 1. toucher un résultat
    await vider(); await p.click('#atp-q'); await p.fill('#atp-q', q); await att(900);
    const cible = await p.evaluate(() => { const g = document.querySelector('.l4 [data-l4-go]') || document.querySelector('#atp-sugg [data-i]'); return g ? (g.dataset.l4Go || '') : null; });
    ok(cible !== null, `« ${q} » : liste de résultats affichée`); if (cible === null) continue;
    await p.click('.l4 [data-l4-go], #atp-sugg [data-i]'); await att(1400); let e = await etat();
    ok(e.fiche && !e.rech && (!cible || e.choisi === cible), `« ${q} », résultat touché : fiche « ${e.titre} » ouverte, liste de recherche fermée`);
    ok(!e.focusQ, `« ${q} », résultat touché : le focus ne revient pas au champ (pas de clavier ni de nouvelle recherche)`);
    await att(1200); e = await etat(); ok(e.fiche && !e.rech, `« ${q} » : la fiche reste affichée 1,2 s plus tard`);
    // 2. validation au clavier : Entrée dans le champ, puis Entrée sur le premier résultat
    await vider(); await p.click('#atp-q'); await p.fill('#atp-q', q); await att(300); await p.keyboard.press('Enter'); await att(500);
    const foc = await p.evaluate(() => !!(document.activeElement && document.activeElement.closest('[data-l4-go], #atp-sugg [data-i]')));
    ok(foc, `« ${q} », Entrée : le premier résultat prend le focus`);
    await p.keyboard.press('Enter'); await att(1400); e = await etat();
    ok(e.fiche && !e.rech && !e.focusQ, `« ${q} », Entrée sur le résultat : fiche « ${e.titre} » ouverte, recherche fermée, focus hors du champ`);
    // 3. fermer la recherche (Échap) : focus rendu au champ, la liste ne se rouvre pas d'elle-même
    await vider(); await p.click('#atp-q'); await p.fill('#atp-q', q); await att(900); await p.keyboard.press('Escape'); await att(900); e = await etat();
    ok(!e.rech, `« ${q} », Échap : la liste de recherche se ferme et ne se rouvre pas (focus ${e.focusQ ? 'rendu au champ' : 'ailleurs'})`);
  }
  ok(!err.length, `aucune erreur JavaScript (${err.length}${err.length ? ' : ' + [...new Set(err)].slice(0, 2).join(' | ') : ''})`);
  console.log(ko ? `${ko} échec(s)` : 'tout est conforme'); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
