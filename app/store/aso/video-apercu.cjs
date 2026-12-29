// Aperçu vidéo App Store (app preview) : parcours réel de l'interface 1.0.2 (app/www) enregistré image par image
// (Chromium, capture d'écran continue), carte en premier, données de démonstration, aucune image Rockstar à l'écran.
// Sortie : iPhone 886 × 1920 et iPad 1200 × 1600, 30 i/s, H.264 ~11 Mb/s, piste AAC stéréo muette (exigée par Apple).
// Usage : node app/store/aso/video-apercu.cjs <app/www> <sortie>
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [W, OUT] = process.argv.slice(2).map((p) => path.resolve(p)); fs.mkdirSync(OUT, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(W, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(8795);
const D = JSON.parse(fs.readFileSync(path.join(W, 'data/ui-donnees.json'))), C = JSON.parse(fs.readFileSync(path.join(W, 'data/carte.json')));
const pr = (f) => f.properties || f, coll = C.features.filter((f) => pr(f).cat === 'collection');
const trouves = coll.filter((_, i) => i % 5 === 0 || i % 7 === 0).map((f) => pr(f).id);
const G = { 'gf:bienvenue': '1', 'gf:demo': '1', 'lg:missions': JSON.stringify(D.missions.map((m) => m.id).slice(0, 38)), 'lg:carte-trouves': JSON.stringify(trouves), 'lg:favs': JSON.stringify(trouves.slice(0, 6).map((id) => ({ type: 'lieu', id }))) };
const defiler = (p, dy, ms) => p.evaluate(([dy, ms]) => new Promise((ok) => { const y0 = scrollY, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, y0 + dy * e); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }), [dy, ms]);
// scènes : [adresse, durée cible (s), actions pendant l'enregistrement]
const vers = (txt, y) => (p) => p.evaluate(([txt, y]) => { const e = [...document.querySelectorAll('h1,h2,h3,b,strong,span,div,p')].find((x) => x.children.length < 3 && x.textContent.trim().startsWith(txt) && x.offsetParent); scrollTo(0, e.getBoundingClientRect().top + scrollY - y); }, [txt, y]).then(() => p.waitForTimeout(500));
// ordre : ouverture courte sur l'accueil (menu principal), carte, véhicules, missions, codes, puis le reste ; total < 30 s
const SC = [
  ['index.html#/', 2.5, async (p) => { await p.waitForTimeout(2400); }],
  ['carte/index.html', 6.5, async (p) => {
    await p.waitForTimeout(500);
    await p.evaluate(() => new Promise((ok) => { const A = window.__CARTE.atlas, a = A.vue ? A.vue() : null, k = Math.min(innerWidth, 600) / 390;
      const d = a && a.s ? a : { x: -3200, y: 700, s: 0.6 / 20 }, f0 = { x: d.x, y: d.y, s: d.s }, f1 = { x: 500, y: 300, s: 0.14 * k }, t0 = performance.now(), ms = 3800;
      const st = (t) => { const q = Math.min(1, (t - t0) / ms), e = q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2; A.setVue({ x: f0.x + (f1.x - f0.x) * e, y: f0.y + (f1.y - f0.y) * e, s: Math.exp(Math.log(f0.s) + (Math.log(f1.s) - Math.log(f0.s)) * e) }); q < 1 ? requestAnimationFrame(st) : ok(); }; requestAnimationFrame(st); }));
    await p.waitForTimeout(1900);
  }, async (p) => { await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000); await p.waitForTimeout(1200);
    await p.evaluate(() => { const K = window.__CARTE; K.sel.clear(); ['argent', 'secrets', 'collection', 'missions', 'activites'].forEach((k) => K.sel.add(k)); K.state.vide = false; K.applyFilter(); if (K.closePanel) K.closePanel(); K.atlas.reset(); }); await p.waitForTimeout(2500); }],
  ['vehicules/pegassi-infernus/index.html', 3.5, async (p) => { await p.waitForTimeout(900); await defiler(p, 240, 1700); await p.waitForTimeout(700); }, vers('Où la trouver', 96)],
  ['index.html#/missions', 3.5, async (p) => { await p.waitForTimeout(800); await defiler(p, 480, 1900); await p.waitForTimeout(700); }],
  ['index.html#/codes', 4.3, async (p) => { await p.waitForTimeout(900); await p.getByText('Xbox', { exact: true }).first().click(); await p.waitForTimeout(1000); await defiler(p, 360, 1500); await p.waitForTimeout(600); }],
  ['index.html#/collections', 2.5, async (p) => { await p.waitForTimeout(600); await defiler(p, 420, 1400); await p.waitForTimeout(400); }],
  ['index.html#/secrets', 2.2, async (p) => { await p.waitForTimeout(600); await defiler(p, 320, 1200); await p.waitForTimeout(300); }],
  ['index.html#/profil', 2.3, async (p) => { await p.waitForTimeout(600); await defiler(p, 400, 1300); await p.waitForTimeout(300); }],
  ['index.html#/horsligne', 2, async (p) => { await p.waitForTimeout(1900); }],
];
(async () => {
  const b = await chromium.launch();
  for (const [nom, w, h] of [['iphone', 443, 960], ['ipad', 600, 800]]) {
    const dir = path.join(OUT, 'images-' + nom); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: nom === 'iphone', locale: 'fr-FR' });
    await ctx.route(/goatcounter|supabase|gta6facile\.fr/, (r) => r.abort());
    await ctx.addInitScript((G) => { for (const [k, v] of Object.entries(G)) localStorage.setItem(k, v); try { sessionStorage.setItem('gf:ouv', '1'); } catch (e) {} }, G);
    const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); const liste = []; let n = 0, scene = 0;
    cdp.on('Page.screencastFrame', async (f) => { const fic = path.join(dir, String(n++).padStart(5, '0') + '.jpg'); fs.writeFileSync(fic, Buffer.from(f.data, 'base64')); liste.push([fic, f.metadata.timestamp, scene]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    for (const [i, [u, , act, prep]] of SC.entries()) {
      await p.goto('http://localhost:8795/' + u); await p.waitForTimeout(1500); await p.addStyleTag({ content: '::-webkit-scrollbar{display:none}*{caret-color:transparent!important}' });
      if (prep) await prep(p);
      scene = i; await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: w * 2, maxHeight: h * 2, everyNthFrame: 1 });
      const t0 = Date.now(); await act(p); const reste = SC[i][1] * 1000 - (Date.now() - t0); if (reste > 0) await p.waitForTimeout(reste);
      await cdp.send('Page.stopScreencast'); await p.waitForTimeout(150); liste.push([null, Date.now() / 1000, i]);
    }
    await ctx.close();
    // durées : par scène, chaque image dure jusqu'à la suivante ; la fin de scène est bornée à la durée cible
    let txt = ''; for (let i = 0; i < SC.length; i++) {
      const L = liste.filter((x) => x[2] === i && x[0]); const fin = liste.find((x) => x[2] === i && !x[0])[1]; const debut = L[0][1];
      L.forEach((x, j) => { const t1 = j + 1 < L.length ? L[j + 1][1] : Math.min(fin, debut + SC[i][1]); txt += `file '${x[0]}'\nduration ${Math.max(0.001, t1 - x[1]).toFixed(4)}\n`; });
      txt += `file '${L[L.length - 1][0]}'\nduration 0.001\n`;
    }
    const lst = path.join(OUT, `liste-${nom}.txt`); fs.writeFileSync(lst, txt);
    const sortie = path.join(OUT, `apercu-${nom}-${w * 2}x${h * 2}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
      '-vf', `scale=${w * 2}:${h * 2}:flags=lanczos,fps=30,format=yuv420p`, '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-b:v', '11M', '-minrate', '11M', '-maxrate', '11M', '-bufsize', '22M', '-x264-params', 'nal-hrd=cbr', '-r', '30',
      '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-shortest', '-t', '29.9', '-movflags', '+faststart', sortie]);
    console.log(nom, 'images', n, '→', sortie);
  }
  await b.close(); srv.close();
})();
