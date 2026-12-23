// Banc de progression (méga-audit, lot 8) : missions principales, facultatives et armes. Pour chaque liste : 0, 1, milieu, avant-dernier,
// 100 %, décocher un élément, rechargement de la page (persistance). Le compteur affiché doit suivre exactement le nombre de cases cochées
// et le total des données. Usage : node banc-progression.cjs [url]   (code de sortie 1 en cas d'anomalie)
const { chromium } = require('playwright'); const B = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const ok = [], ko = []; const T = (n, v, d = '') => (v ? ok : ko).push(n + (d ? ' — ' + d : ''));
(async () => { const br = await chromium.launch(); const c = await br.newContext({ viewport: { width: 440, height: 956 } });
  await c.addInitScript(() => localStorage.setItem('gf:bienvenue', '1')); const p = await c.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  const go = async (h) => { await p.goto(B + 'index.html' + h); await p.waitForTimeout(900); };
  const lire = async (re) => { const t = await p.evaluate(() => document.querySelector('#app').innerText); const m = t.match(re); return m ? [+m[1], +m[2]] : null; };
  // cases cliquées par programme (élément.click()) : les chapitres repliés gardent leurs cases dans le DOM ; même gestionnaire que le doigt
  const LISTES = [
    { nom: 'missions principales', h: '#/missions', sel: '.ck[data-mf]', vue: 'histoire', re: /(\d+)\s*\/\s*(\d+) étapes/ },
    { nom: 'missions facultatives', h: '#/missions', sel: '.ck[data-mf]', vue: 'fac', re: /Facultatives\s*:\s*(\d+)\s*\/\s*(\d+)/ },
  ];
  for (const L of LISTES) {
    const vue = async () => { await p.evaluate((v) => { const b = document.querySelector(`[data-mv="${v}"]`); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }, L.vue); await p.waitForTimeout(400); };
    await go(L.h); await vue(); const r0 = await lire(L.re); if (!r0) { T(`${L.nom} : compteur introuvable`, false); continue; }
    const tot = r0[1]; T(`${L.nom} : départ à 0 / ${tot}`, r0[0] === 0, `${r0[0]} / ${r0[1]}`);
    const cases = async (etat) => p.$$eval(L.sel + `[aria-pressed="${etat}"]`, (x) => x.filter((e) => !e.closest('[hidden]') && getComputedStyle(e.closest('.mis') || e).display !== 'none').length);
    const n = await cases('false'); T(`${L.nom} : cases visibles = total`, n === tot, `${n} cases pour ${tot}`);
    const coche = async (k) => { await p.evaluate(([sel, k]) => { const els = [...document.querySelectorAll(sel + '[aria-pressed="false"]')].filter((e) => !e.closest('[hidden]') && getComputedStyle(e.closest('.mis') || e).display !== 'none'); for (let i = 0; i < k && i < els.length; i++) els[i].click(); }, [L.sel, k]); await p.waitForTimeout(400); };
    const etat = async () => (await lire(L.re)) || [NaN, NaN];
    for (const [lab, k] of [['1', 1], ['milieu', Math.floor(tot / 2)], ['avant-dernier', tot - 1], ['100 %', tot]]) {
      const cur = (await etat())[0]; await coche(k - cur); const e = await etat(); const nbc = await cases('true');
      T(`${L.nom} : ${lab} (${k})`, e[0] === k && nbc === k && e[1] === tot, `affiché ${e[0]} / ${e[1]}, cochées ${nbc}`);
    }
    await p.evaluate((sel) => { const e = [...document.querySelectorAll(sel + '[aria-pressed="true"]')].filter((e) => getComputedStyle(e.closest('.mis') || e).display !== 'none')[0]; e && e.click(); }, L.sel); await p.waitForTimeout(400);
    let e = await etat(); T(`${L.nom} : décocher`, e[0] === tot - 1, `${e[0]}`);
    await p.reload(); await p.waitForTimeout(1200); await vue(); e = await etat(); const nbc = await cases('true');
    T(`${L.nom} : après rechargement`, e[0] === tot - 1 && nbc === tot - 1, `affiché ${e[0]}, cochées ${nbc}`);
  }
  // armes : « Je l'ai » sur la fiche ; compteur « N / 92 armes confirmées obtenues » de la liste
  await go('#/armes'); const a0 = await lire(/(\d+)\s*\/\s*(\d+) armes confirmées obtenues/); const ids = await p.evaluate(async () => (await (await fetch('data/ui-donnees.json')).json()).armes.filter((a) => a.ok).map((a) => a.id));
  T('armes : départ à 0 et total = armes confirmées des données', a0 && a0[0] === 0 && a0[1] === ids.length, a0 ? `${a0[0]} / ${a0[1]} (données ${ids.length})` : 'compteur introuvable');
  let fait = 0;
  for (const [lab, k] of [['1', 1], ['milieu', Math.floor(ids.length / 2)], ['avant-dernier', ids.length - 1], ['100 %', ids.length]]) {
    for (; fait < k; fait++) { await p.goto(B + 'index.html#/a/' + ids[fait]); await p.waitForTimeout(250); await p.evaluate(() => { const b = document.querySelector('[data-obt][aria-pressed="false"]'); b && b.click(); }); }
    await go('#/armes'); const e = await lire(/(\d+)\s*\/\s*(\d+) armes confirmées obtenues/); T(`armes : ${lab} (${k})`, e && e[0] === k, e ? `${e[0]} / ${e[1]}` : '');
  }
  await p.goto(B + 'index.html#/a/' + ids[0]); await p.waitForTimeout(300); await p.evaluate(() => { const b = document.querySelector('[data-obt][aria-pressed="true"]'); b && b.click(); });
  await go('#/armes'); let ea = await lire(/(\d+)\s*\/\s*(\d+) armes confirmées obtenues/); T('armes : décocher', ea && ea[0] === ids.length - 1, ea ? `${ea[0]}` : '');
  await p.reload(); await p.waitForTimeout(1200); ea = await lire(/(\d+)\s*\/\s*(\d+) armes confirmées obtenues/); T('armes : après rechargement', ea && ea[0] === ids.length - 1, ea ? `${ea[0]}` : '');
  T('aucune erreur JS', !err.length, [...new Set(err)].slice(0, 3).join(' | '));
  console.log(ok.map((x) => 'OK  ' + x).concat(ko.map((x) => 'KO  ' + x)).join('\n')); await br.close(); process.exit(ko.length ? 1 : 0); })();
