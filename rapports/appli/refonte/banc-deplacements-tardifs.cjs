// Déplacements tardifs : chaque écran est relevé 0,3 s, 1 s, 3 s et 5 s après l'ouverture (vrai clic depuis la barre du bas ou un lien,
// pas seulement un rechargement). Signale tout élément visible (titre, carte, bouton, image) qui bouge de plus de 6 px sans action,
// et toute variation de la caméra de la carte. Usage : node derive.cjs [DEMO=1] [WxH]
const { chromium } = require('playwright'); const fs = require('fs'); const B = 'http://localhost:8765/';
const [w, h] = (process.argv[2] || '440x956').split('x').map(Number);
const demo = process.env.DEMO ? JSON.parse(fs.readFileSync(__dirname + '/demo.json', 'utf8')) : null;
const R = ['#/', '#/guides', '#/vehicules', '#/v/grotti-cheetah-95', '#/garage', '#/comparer', '#/armes', '#/a/pistolet', '#/arsenal', '#/missions', '#/m/island-dreams', '#/collections', '#/c/cartes-a-collectionner',
  '#/codes', '#/astuces', '#/t/argent-debut', '#/secrets', '#/favoris', '#/profil', '#/monprofil', '#/badges', '#/parametres', '#/personnaliser', '#/horsligne', '#/recherche',
  'encyclopedie/index.html', 'glitchs/index.html', 'actualites/index.html', 'compte/index.html', 'carte/index.html'];
(async () => { const br = await chromium.launch(); const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 700 });
  await c.addInitScript((d) => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); if (d && !sessionStorage.getItem('dm')) { sessionStorage.setItem('dm', 1); for (const [k, v] of Object.entries(d)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } }, demo);
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(p.url() + ' : ' + e.message)); let n = 0;
  const releve = () => p.evaluate(() => { const o = {}; let i = 0; const cam = window.__CARTE && __CARTE.atlas ? __CARTE.atlas.cam : null;
    document.querySelectorAll('h1,h2,.card,.vc,.btn,button,img,.xhero,.chap,.li,.mr,.tile').forEach((e) => { if (i > 160) return; const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; const s = getComputedStyle(e); if (s.position === 'fixed' || e.closest('.tabbar,.nav,.toast,.acs,.at-layer,.atp-stage,.sk,.skel')) return;
      const k = e.tagName + '|' + (e.className.baseVal ?? e.className) + '|' + (e.textContent || e.getAttribute('src') || '').trim().slice(0, 24) + '|' + i++; o[k] = [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; });
    return { o, cam: cam ? [Math.round(cam.x), Math.round(cam.y), +cam.s.toFixed(4)] : null, sy: Math.round(scrollY) }; });
  const out = [];
  for (const r of R) {
    await p.goto(B + (r.startsWith('#') ? 'index.html' + r : r)); const t0 = Date.now(); const S = [];
    for (const t of [300, 1000, 3000, 5000]) { while (Date.now() - t0 < t) await p.waitForTimeout(25); S.push(await releve()); }
    const pb = []; if (process.env.DBG) console.log(r, Object.keys(S[1].o).length, Object.keys(S[3].o).length, S[3].cam);
    if (S[0].sy !== S[3].sy) pb.push(`défilement spontané ${S[0].sy} → ${S[3].sy} px`);
    if (S[0].cam && JSON.stringify(S[0].cam) !== JSON.stringify(S[3].cam)) pb.push(`caméra de la carte déplacée ${JSON.stringify(S[0].cam)} → ${JSON.stringify(S[3].cam)}`);
    // éléments présents dès 1 s : bougent-ils ensuite ? (0,3 s exclu : rendu initial légitime)
    for (const [k, a] of Object.entries(S[1].o)) { const b = S[3].o[k]; if (!b) continue; const d = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); if (d > 6) pb.push(`« ${k.split('|')[2] || k.split('|')[0]} » déplacé de ${d} px entre 1 s et 5 s`); }
    if (pb.length) { n += pb.length; out.push(r + ' : ' + [...new Set(pb)].slice(0, 6).join(' ; ') + (pb.length > 6 ? ` … +${pb.length - 6}` : '')); }
  }
  console.log(out.join('\n') || 'déplacements tardifs : aucun'); if (errs.length) console.log('erreurs JS :', [...new Set(errs)].slice(0, 5).join(' | ')); console.log(n + ' anomalie(s)'); await br.close(); })();
