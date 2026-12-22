// illustrations : chargement (aucun 404), variantes de « Reprendre », tuiles de l'encyclopédie, flou sans spoiler, photos authentiques prioritaires
const { chromium } = require('playwright'); const B = 'http://localhost:8765/';
(async () => { const br = await chromium.launch(); let ko = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'KO  ') + m); if (!c) ko++; };
  const vu = new Set(), e404 = [];
  const ctxP = async (init) => { const c = await br.newContext({ viewport: { width: 393, height: 852 }, offline: false }); await c.addInitScript(init); c.on('response', (r) => { const u = r.url(); if (u.includes('/assets/illu/')) { if (r.status() >= 400) e404.push(u); else vu.add(u.split('/').pop()); } }); return c; };
  const V = [['#/m/island-dreams', 'reprendre-missions'], ['#/arsenal', 'reprendre-armes'], ['#/garage', 'reprendre-vehicules'], ['#/collections', 'reprendre-collections'], ['#/t/argent-debut', 'astuce-argent'], ['lieux/index.html', 'reprendre-guide']];
  for (const [h, att] of V) { const c = await ctxP(([h]) => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('gf:reprendre', JSON.stringify({ h, t: 'Essai', s: 'x', i: 'flag', ts: Date.now() })); });
    await c.addInitScript((h) => {}, [h]); const p = await c.newPage(); await p.addInitScript(([h]) => localStorage.setItem('gf:reprendre', JSON.stringify({ h, t: 'Essai', s: 'x', i: 'flag', ts: Date.now() })), [h]);
    await p.goto(B + 'index.html#/'); await p.waitForTimeout(900); const src = await p.$eval('.xrep-i img', (e) => e.getAttribute('src')).catch(() => 'aucune');
    ok(src.includes(att), `Reprendre ${h} → ${src.split('/').pop()}`); await c.close(); }
  { const c = await ctxP(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('gf:reprendre', JSON.stringify({ h: '#/v/grotti-cheetah-95', t: 'Grotti Cheetah', s: 'Véhicules', i: 'car', img: 'photos/grotti-cheetah-95.webp', ts: Date.now() })); });
    const p = await c.newPage(); await p.goto(B + 'index.html#/'); await p.waitForTimeout(800); ok((await p.$eval('.xrep-i img', (e) => e.getAttribute('src'))).startsWith('photos/'), 'Reprendre une fiche : la photo authentique reste prioritaire'); await c.close(); }
  for (const r of ['index.html#/', 'index.html#/guides', 'index.html#/collections', 'index.html#/missions', 'index.html#/astuces', 'index.html#/secrets', 'encyclopedie/index.html', 'index.html#/vehicules', 'index.html#/monprofil', 'index.html#/profil', 'index.html#/badges', 'actualites/index.html', 'glitchs/index.html']) {
    const c = await ctxP(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); }); const p = await c.newPage(); await p.goto(B + r); await p.waitForTimeout(1000);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); document.querySelectorAll('.liste, main, .vue').forEach((e) => e.scrollTop = y); await new Promise((r) => setTimeout(r, 60)); } }); await p.waitForTimeout(400);
    if (r.includes('actualites')) { for (let n = 0; n < 6; n++) { const b = await p.$('[data-more]:visible, .more:visible'); if (!b) break; await b.click().catch(() => {}); await p.waitForTimeout(300); } await p.waitForTimeout(500); }
    if (r.includes('secrets')) { await p.evaluate(() => document.querySelectorAll('details').forEach((d) => d.open = true)); await p.waitForTimeout(500); }
    if (r.includes('encyclopedie')) ok(await p.evaluate(() => [...document.querySelectorAll('.doors--6 .door')].filter((d) => /illu\/encyclopedie-/.test(d.style.backgroundImage)).length) === 6, 'encyclopédie : 6 tuiles illustrées');
    if (r.includes('vehicules')) ok(await p.evaluate(() => [...document.querySelectorAll('.vc img')].every((i) => !i.src.includes('/illu/'))), 'catalogue véhicules : uniquement des photos authentiques');
    await c.close(); }
  { const c = await ctxP(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('lg:prefs', '{"spoil":"off"}'); }); const p = await c.newPage(); await p.goto(B + 'index.html#/secrets'); await p.waitForTimeout(900);
    ok(await p.evaluate(() => document.querySelector('.resume').classList.contains('flou') && document.querySelectorAll('.ci.pi-il.flou').length > 5), 'sans spoiler : résumé et vignettes des secrets floutés');
    await p.click('.resume'); ok(await p.evaluate(() => !document.querySelector('.resume').classList.contains('flou')), 'toucher : révélé'); await c.close(); }
  { const c = await ctxP(() => { sessionStorage.setItem('gf:ouv', '1'); }); const p = await c.newPage(); await p.goto(B + 'index.html'); await p.waitForTimeout(1200); await c.setOffline(true); await p.reload().catch(() => {}); await c.close(); }
  ok(!e404.length, 'aucune illustration manquante (404) ' + e404.slice(0, 3).join(' '));
  const tous = require('fs').readdirSync(__dirname + '/../wt/app/ui/illu'), non = tous.filter((f) => !vu.has(f));
  console.log('illustrations affichées pendant l’essai : ' + vu.size + ' / ' + tous.length + (non.length ? ' ; non vues ici : ' + non.join(', ') : ''));
  console.log(ko ? ko + ' échec(s)' : 'illustrations : tout est OK'); await br.close(); })();
