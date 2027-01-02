// Intégration lots 1 à 9 : recherche de Guides → Missions dans l'appli. « SAW » et « Papa AudaCity » doivent être retrouvés
// quel que soit l'onglet choisi (Histoire, Facultatives, Manquables, Toutes), avec le même résultat, et le mode anti-spoiler
// doit être respecté (missions à venir floutées, missions faites lisibles, aucun résumé affiché dans la liste).
// Usage : node app/scripts-ci/essai-missions-recherche.cjs <app/www> [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(), w = +W, h = +H;
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const D = JSON.parse(fs.readFileSync(path.join(root, 'data/ui-donnees.json'), 'utf8')).missions;
  const nrm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const attendu = (q) => D.filter((m) => nrm(q).split(' ').every((x) => nrm([m.n, m.en, m.dn].join(' ')).includes(x))).map((m) => m.id).sort();
  // trois profils : anti-spoiler désactivé ; activé sans mission faite ; activé avec l'histoire faite jusqu'au chapitre 2 et « Cascades AudaCity » faite
  const hist = D.filter((m) => !m.fac), faitesCh2 = [...hist.filter((m) => ['prologue', '1', '2'].includes(String(m.ch))).map((m) => m.id), 'audacity-stunts'];
  const profils = [['anti-spoiler désactivé', {}, []], ['anti-spoiler activé, aucune mission faite', { spoil: 'off' }, []], ['anti-spoiler activé, histoire faite jusqu’au chapitre 2', { spoil: 'off' }, faitesCh2]];
  const errs = [];
  for (const [nomP, prefs, faites] of profils) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 });
    await c.addInitScript(([prefs, faites]) => { if (sessionStorage.getItem('emr')) return; sessionStorage.setItem('emr', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('lg:prefs', JSON.stringify(prefs)); localStorage.setItem('lg:missions', JSON.stringify(faites)); }, [prefs, faites]);
    await c.route('**/*', (r) => (/^http:\/\/localhost:/.test(r.request().url()) ? r.continue() : r.abort('internetdisconnected')));
    const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://localhost:${srv.address().port}/index.html#/missions`); await p.waitForTimeout(2500);
    const sp = !!prefs.spoil, F = new Set(faites), iNx = D.indexOf(hist.find((m) => !F.has(m.id)));
    const doitFlou = (id) => sp && !F.has(id) && D.findIndex((m) => m.id === id) > iNx;
    for (const q of ['SAW', 'saw', 'Papa AudaCity', 'papa audacity']) {
      const ref = attendu(q); const vus = [];
      for (const [vue, lib] of [['histoire', 'Histoire'], ['fac', 'Facultatives'], ['man', 'Manquables'], ['toutes', 'Toutes']]) {
        await p.fill('[data-mq]', ''); await p.waitForTimeout(400);
        await p.click(`[data-mv="${vue}"]`); await p.waitForTimeout(300);
        await p.fill('[data-mq]', q); await p.waitForTimeout(700);
        const R = await p.evaluate(() => [...document.querySelectorAll('.mr a')].map((a) => ({ id: decodeURIComponent(a.getAttribute('href').replace('#/m/', '')), flou: a.querySelector('.mn').classList.contains('flou') })));
        const onglet = await p.evaluate(() => (document.querySelector('[data-mv][aria-pressed="true"]') || {}).dataset?.mv);
        const ids = R.map((x) => x.id).sort();
        const floutes = R.every((x) => x.flou === doitFlou(x.id));
        vus.push(ids.join(','));
        ok(ids.length && ids.join() === ref.join() && floutes && onglet === vue, `${nomP} · onglet ${lib} · « ${q} » : ${ids.length}/${ref.length} mission(s) (${ids.slice(0, 2).join(', ')}${ids.length > 2 ? '…' : ''}), floutage ${floutes ? 'conforme' : 'NON conforme'} (${R.filter((x) => x.flou).length} floutée(s))`);
      }
      ok(new Set(vus).size === 1, `${nomP} · « ${q} » : même résultat sur les 4 onglets`);
    }
    // aucune donnée de spoiler dans la liste (résumés et objectifs absents), onglet rétabli après effacement
    const liste = await p.evaluate(() => document.querySelector('.chaps') ? document.querySelector('.chaps').textContent : '');
    ok(!D.some((m) => m.rs && m.rs.length > 40 && liste.includes(m.rs.slice(0, 40))), `${nomP} : aucun résumé de mission dans les résultats`);
    await p.fill('[data-mq]', ''); await p.waitForTimeout(700);
    const apres = await p.evaluate(() => ({ st: !!document.querySelector('.sub[role=status]'), n: document.querySelectorAll('.mr').length }));
    ok(!apres.st && apres.n === D.length, `${nomP} : recherche effacée, retour à l’onglet choisi (Toutes, ${apres.n} missions)`);
    await c.close();
  }
  ok(!errs.length, `erreurs JavaScript : ${errs.length} ${errs.slice(0, 2).join(' | ')}`);
  console.log(`missions, recherche (appli ${w}×${h}) : ${n - ko}/${n}`);
  await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
