// Compte : « Continuer sans compte » visible, non recouvert par la barre du bas, activable ; clavier simulé (hauteur réduite)
const { chromium } = require('playwright'); let ko = 0;
(async () => { const br = await chromium.launch();
  for (const [w, h] of [[360, 800], [375, 667], [412, 915], [430, 932]]) for (const kb of [0, 1]) {
    const c = await br.newContext({ viewport: { width: w, height: h } }); await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); }); const p = await c.newPage();
    await p.goto('http://localhost:8765/compte/index.html'); await p.waitForTimeout(1000);
    if (kb) { await p.focus('[data-form="connexion"] input[type=email]'); await p.setViewportSize({ width: w, height: h - 300 }); await p.waitForTimeout(300); await p.evaluate(() => document.activeElement.blur()); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => { const b = document.querySelector('.appli-sans-b'); b.scrollIntoView({ block: 'nearest' }); const q = b.getBoundingClientRect(); const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { libre: !!e && (e === b || b.contains(e)), sansDefil: scrollY === 0, bas: Math.round(q.bottom), H: innerHeight }; });
    await p.click('.appli-sans-b'); await p.waitForTimeout(800); const ok = r.libre && /#\/profil/.test(p.url());
    if (!ok) ko++; console.log(`${w}×${h}${kb ? ' clavier ouvert puis fermé' : ''} : ${r.libre ? 'visible' : 'RECOUVERT'}${r.sansDefil ? ' sans défiler' : ' après défilement'}, ${/#\/profil/.test(p.url()) ? 'ouvre le profil' : 'NE S’OUVRE PAS'}`);
    await c.close(); }
  console.log(ko ? ko + ' problème(s)' : 'continuer sans compte : OK'); await br.close(); })();
