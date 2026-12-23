// essai local de la synchronisation de public.espace_appli (Supabase simulé ; aucune base réelle)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const br = await chromium.launch(); const errs = []; const R = [];
  const appareil = async (init) => { const ctx = await br.newContext({ viewport: { width: 393, height: 852 } });
    await ctx.route('**/assets/supabase.min.js', (r) => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/mock-sb2.js', 'utf8') }));
    await ctx.addInitScript(init || (() => {})); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto('http://localhost:8765/compte/index.html'); await p.waitForFunction(() => window.__mock); return p; };
  const L = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), k);
  const pause = (p) => p.waitForTimeout(900);
  // appareil 1 : pseudo, repère, « plus tard », historique ; connexion A → envoi
  const p1 = await appareil(); const base = await p1.evaluate(() => localStorage.getItem('mock:espace_appli'));
  await p1.evaluate(() => { const m = { profil: 100, reperes: 100, plustard: 100 }; localStorage.setItem('gf:profil', JSON.stringify({ p: 'Tommy', av: 2, ban: 0 })); localStorage.setItem('gf:reperes', JSON.stringify([{ id: 'r1', n: 'Planque', x: 1, y: 2, ts: 1 }]));
    localStorage.setItem('gf:plustard', JSON.stringify([{ h: '#/t/a', t: 'A', ts: 5 }])); localStorage.setItem('gf:vus', JSON.stringify([{ h: '#/v/x', t: 'X', ts: 10 }])); localStorage.setItem('gf:ea-maj', JSON.stringify(m)); });
  await p1.evaluate(() => window.__mock.login('A')); await pause(p1);
  const dist = (p) => p.evaluate(() => window.__mock.db('espace_appli').A);
  let d = await dist(p1); R.push(['envoi appareil 1', d && d.profil.p === 'Tommy' && d.reperes.length === 1 && d.plustard.length === 1 && d.vus.length === 1, JSON.stringify(d && d.profil)]);
  // appareil 2 (même base simulée, partagée par localStorage du même domaine → on copie la base) : connexion A → reçoit tout
  const dbA = await p1.evaluate(() => localStorage.getItem('mock:espace_appli')), dbE = await p1.evaluate(() => localStorage.getItem('mock:espace'));
  const p2 = await appareil(new Function(`if (!sessionStorage.getItem('ini')) { sessionStorage.setItem('ini', 1); localStorage.setItem('mock:espace_appli', ${JSON.stringify(dbA)}); localStorage.setItem('mock:espace', ${JSON.stringify(dbE)}); localStorage.setItem('gf:vus', JSON.stringify([{ h: '#/v/y', t: 'Y', ts: 20 }])); }`));
  await p2.evaluate(() => window.__mock.login('A')); await pause(p2);
  R.push(['réception appareil 2', (await L(p2, 'gf:profil') || {}).p === 'Tommy' && (await L(p2, 'gf:reperes')).length === 1, '']);
  R.push(['historiques réunis', (await L(p2, 'gf:vus')).map((x) => x.h).join() === '#/v/y,#/v/x', (await L(p2, 'gf:vus')).map((x) => x.h).join()]);
  // modification plus récente sur l'appareil 2 (suppression du repère) → l'emporte, sans résurrection
  await p2.evaluate(() => { localStorage.setItem('gf:reperes', '[]'); const m = JSON.parse(localStorage.getItem('gf:ea-maj')); m.reperes = Date.now(); localStorage.setItem('gf:ea-maj', JSON.stringify(m)); });
  await p2.reload(); await p2.waitForFunction(() => window.__mock); await p2.evaluate(() => window.__mock.login('A')); await pause(p2);
  d = await dist(p2); R.push(['suppression propagée (plus récente)', d.reperes.length === 0, '']);
  // table absente (migration non appliquée) : aucune erreur, une seule tentative puis pause de 24 h
  const p3 = await appareil(() => { localStorage.setItem('mock:absent', '1'); });
  await p3.evaluate(() => window.__mock.login('B')); await pause(p3); const n1 = await p3.evaluate(() => window.__mock.appels);
  await p3.reload(); await p3.waitForFunction(() => window.__mock); await p3.evaluate(() => window.__mock.login('B')); await pause(p3);
  R.push(['table absente : silencieux, pas de nouvelle tentative', n1 === 1 && (await p3.evaluate(() => window.__mock.appels)) === 0 && !!(await p3.evaluate(() => localStorage.getItem('gf:ea-absent'))), '']);
  R.push(['progression du site intacte', !!(await p3.evaluate(() => localStorage.getItem('mock:espace'))), '']);
  for (const [n, ok, x] of R) console.log((ok ? 'OK  ' : 'ÉCHEC ') + n + (x ? ' — ' + x : ''));
  console.log(errs.join('\n') || 'aucune erreur'); await br.close(); })();
