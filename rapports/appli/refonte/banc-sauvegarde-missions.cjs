// Banc de migration (méga-audit) : un joueur qui a terminé TOUTES les missions de l'ancienne version de l'appli ouvre la nouvelle.
// 1) ancienne appli : toutes les cases « mission faite » cochées ; 2) copie exacte du localStorage dans la nouvelle appli ;
// 3) contrôles : aucune validation perdue, aucune nouvelle mission cochée d'office, compteurs principal / facultatif / global cohérents.
// Usage : node banc-sauvegarde-missions.cjs <url ancienne> <url nouvelle>
const { chromium } = require('playwright'); const [A, N] = process.argv.slice(2).map((u) => u.replace(/\/?$/, '/'));
const ok = [], ko = []; const T = (n, v, d = '') => (v ? ok : ko).push(n + (d ? ' — ' + d : ''));
(async () => { const br = await chromium.launch(); const vp = { viewport: { width: 440, height: 956 } };
  const ctxA = await br.newContext(vp); await ctxA.addInitScript(() => localStorage.setItem('gf:bienvenue', '1')); const a = await ctxA.newPage();
  await a.goto(A + 'index.html#/missions'); await a.waitForTimeout(1200);
  const idsA = await a.evaluate(async () => (await (await fetch('data/ui-donnees.json')).json()).missions.map((m) => m.id));
  for (const v of ['histoire', 'fac']) { await a.evaluate((v) => document.querySelector(`[data-mv="${v}"]`)?.click(), v); await a.waitForTimeout(400); await a.evaluate(() => document.querySelectorAll('.ck[data-mf][aria-pressed="false"]').forEach((b) => b.click())); await a.waitForTimeout(400); }
  const store = await a.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  const faitesA = JSON.parse(store['lg:missions'] || '[]').filter((id) => idsA.includes(id)).length; // clé de l'appli : lg:missions
  T('ancienne appli : toutes les missions cochées (sauvegarde)', faitesA === idsA.length, `${faitesA} / ${idsA.length}`);
  const ctxN = await br.newContext(vp); await ctxN.addInitScript((s) => { if (!sessionStorage.getItem('copie')) { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); sessionStorage.setItem('copie', '1'); } }, store);
  const n = await ctxN.newPage(); const err = []; n.on('pageerror', (e) => err.push(e.message));
  await n.goto(N + 'index.html#/missions'); await n.waitForTimeout(1200);
  const D = await n.evaluate(async () => (await (await fetch('data/ui-donnees.json')).json()).missions.map((m) => ({ id: m.id, fac: !!m.fac })));
  const nouvelles = D.filter((m) => !idsA.includes(m.id)).map((m) => m.id); const retirees = idsA.filter((id) => !D.some((m) => m.id === id));
  T('identifiants : aucune mission retirée ni renumérotée', !retirees.length, retirees.join(', ') || `${nouvelles.length} nouvelle(s) : ${nouvelles.join(', ')}`);
  const etat = await n.evaluate(() => [...document.querySelectorAll('.ck[data-mf]')].map((b) => [b.dataset.mf, b.getAttribute('aria-pressed') === 'true']));
  const coche = Object.fromEntries(etat);
  T('anciennes validations conservées', idsA.every((id) => coche[id] !== false), `${idsA.filter((id) => coche[id] === false).length} perdue(s)`);
  T('nouvelle mission non cochée d\'office', nouvelles.every((id) => coche[id] === false), nouvelles.map((id) => `${id} : ${coche[id]}`).join(', '));
  const txt = await n.evaluate(() => document.querySelector('#app').innerText);
  const H = D.filter((m) => !m.fac), F = D.filter((m) => m.fac);
  const fH = H.filter((m) => idsA.includes(m.id)).length, fF = F.filter((m) => idsA.includes(m.id)).length;
  const mH = txt.match(/(\d+)\s*\/\s*(\d+) étapes/); T('compteur principal', mH && +mH[1] === fH && +mH[2] === H.length, mH ? `${mH[1]} / ${mH[2]} (attendu ${fH} / ${H.length})` : 'introuvable');
  await n.evaluate(() => document.querySelector('[data-mv="fac"]')?.click()); await n.waitForTimeout(400);
  const t2 = await n.evaluate(() => document.querySelector('#app').innerText); const mF = t2.match(/Facultatives\s*:\s*(\d+)\s*\/\s*(\d+)/);
  T('compteur facultatif', mF && +mF[1] === fF && +mF[2] === F.length, mF ? `${mF[1]} / ${mF[2]} (attendu ${fF} / ${F.length})` : 'introuvable');
  await n.goto(N + 'index.html#/profil'); await n.waitForTimeout(1200); const tp = await n.evaluate(() => document.querySelector('#app').innerText);
  const mG = tp.match(/Histoire\s*(\d+)\s*\/\s*(\d+)/); T('profil : « Histoire » = progression principale (pas de compteur global dans l\'appli)', mG && +mG[1] === fH && +mG[2] === H.length, mG ? `${mG[1]} / ${mG[2]} (attendu ${fH} / ${H.length})` : 'introuvable');
  T('aucune erreur JS', !err.length, err.slice(0, 2).join(' | '));
  console.log(ok.map((x) => 'OK  ' + x).concat(ko.map((x) => 'KO  ' + x)).join('\n')); await br.close(); process.exit(ko.length ? 1 : 0); })();
