// hors ligne : aucune requête externe possible ; les écrans principaux s'affichent sans erreur JS ni texte parasite
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const c = await br.newContext({ viewport: { width: 440, height: 956 } }); await c.route(/^https?:\/\/(?!localhost)/, (r) => r.abort('internetdisconnected'));
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); Object.defineProperty(navigator, 'onLine', { get: () => false }); });
  const p = await c.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message)); const ko = [];
  for (const r of ['index.html#/', 'index.html#/missions', 'index.html#/armes', 'index.html#/vehicules', 'index.html#/garage', 'index.html#/profil', 'index.html#/codes', 'index.html#/secrets', 'carte/index.html', 'glitchs/index.html', 'compte/index.html']) {
    await p.goto('http://localhost:8765/' + r); await p.waitForTimeout(900); const t = await p.evaluate(() => document.body.innerText); if (t.length < 80 || /undefined|\bnull\b|NaN|\[object/.test(t)) ko.push(r); }
  console.log(ko.length || err.length ? 'KO ' + ko.join(',') + ' ' + err.slice(0, 3).join(' | ') : 'hors ligne : 11 écrans affichés, aucune erreur'); await br.close(); })();
