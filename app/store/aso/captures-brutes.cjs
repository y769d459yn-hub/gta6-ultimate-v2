// Captures brutes des écrans réels de l'appli 1.0.2 (app/www), pour les visuels App Store.
// Aucune image d'origine Rockstar à l'écran : carte sans catégories à photos (véhicules, armes), fiches véhicule et arme
// cadrées sous leur photo, écrans natifs avec les illustrations propres à l'appli. Données de démonstration, aucun compte.
// Usage : node app/store/aso/captures-brutes.cjs <app/www> <dossier de sortie>
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [W, OUT] = process.argv.slice(2).map((p) => path.resolve(p)); fs.mkdirSync(OUT, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(W, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(8794);
const D = JSON.parse(fs.readFileSync(path.join(W, 'data/ui-donnees.json')));
const C = JSON.parse(fs.readFileSync(path.join(W, 'data/carte.json')));
const pr = (f) => f.properties || f;
// démonstration : 38 missions faites, 1 141 objets de collection trouvés, 6 favoris
const mis = D.missions.map((m) => m.id).slice(0, 38);
const coll = C.features.filter((f) => pr(f).cat === 'collection');
const trouves = coll.filter((_, i) => i % 5 === 0 || i % 7 === 0).map((f) => pr(f).id);
const G = { 'gf:bienvenue': '1', 'gf:demo': '1', 'lg:missions': JSON.stringify(mis), 'lg:carte-trouves': JSON.stringify(trouves),
  'lg:favs': JSON.stringify(trouves.slice(0, 6).map((id) => ({ type: 'lieu', id }))) };
const vers = (txt, y) => async (p) => { await p.evaluate(([txt, y]) => { const e = [...document.querySelectorAll('h1,h2,h3,b,strong,span,div,p')].find((x) => x.children.length < 3 && x.textContent.trim().startsWith(txt) && x.offsetParent);
  if (!e) throw new Error('introuvable : ' + txt); scrollTo(0, e.getBoundingClientRect().top + scrollY - y); }, [txt, y]); await p.waitForTimeout(700); };
const carte = (zoom) => async (p) => {
  await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000);
  await p.waitForTimeout(1200);
  await p.evaluate((zoom) => { const K = window.__CARTE, A = K.atlas; K.sel.clear(); ['argent', 'secrets', 'collection', 'missions', 'activites'].forEach((k) => K.sel.add(k)); K.state.vide = false; K.applyFilter(); if (K.closePanel) K.closePanel();
    A.setVue({ x: zoom.x, y: zoom.y, s: zoom.s * Math.min(innerWidth, 600) / 390 }); }, zoom);
  await p.waitForTimeout(3500);
};
const S = [
  ['1-carte', 'carte/index.html', carte(JSON.parse(process.env.ZOOM || '{"x":500,"y":300,"s":0.14}'))],
  ['2-vehicules', 'vehicules/pegassi-infernus/index.html', vers('Où la trouver', 96)],
  ['2b-catalogue', 'vehicules/index.html', null],
  ['3-codes', 'index.html#/codes', null],
  ['4-armes', 'armes/es9/index.html', vers('Performances', 92)],
  ['4b-armes', 'index.html#/armes', null],
  ['5-missions', 'index.html#/missions', null],
  ['6-collections', 'index.html#/collections', null],
  ['6b-secrets', 'index.html#/secrets', null],
  ['7-profil', 'index.html#/profil', null],
  ['8-horsligne', 'index.html#/horsligne', null],
  ['8b-guides', 'index.html#/guides', null],
];
// fragments d'interface (iPhone, ×3) posés en surimpression sur les visuels : zone fixe ou carte qui contient un texte
// fragment = plus petit élément encadré (bordure) contenant tous les textes donnés, ou zone fixe de l'écran
const bloc = (...txt) => async (p) => { const h = await p.evaluateHandle((txt) => { const L = [...document.querySelectorAll('section,article,div,a,li,ul,button')].filter((x) => x.offsetParent && txt.every((t) => x.textContent.includes(t)));
  L.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height); let c = L[0]; while (c.parentElement && (parseFloat(getComputedStyle(c).borderTopWidth) === 0 || c.getBoundingClientRect().height < 40) && c.getBoundingClientRect().height < 500) c = c.parentElement; c.scrollIntoView({ block: 'center' }); return c; }, txt);
  await p.waitForTimeout(400); return h.asElement(); };
// zone fixe sous un texte : le texte est amené à 200 px du haut de l'écran, puis la zone [200 - avant, 200 + apres] est découpée
const sous = (txt, avant, apres) => async (p) => { await vers(txt, 200)(p); return { x: 0, y: 200 - avant, width: 390, height: avant + apres }; };
const F = [
  ['f2', 'vehicules/index.html', async () => ({ x: 0, y: 44, width: 390, height: 336 })],
  ['f3', 'codes/index.html', bloc('Comment activer les codes', 'Xbox')],
  ['f4', 'index.html#/armes', async () => ({ x: 0, y: 6, width: 390, height: 236 })],
  ['f5', 'missions/index.html', sous('Que faire maintenant', 30, 112)],
  ['f6', 'index.html#/secrets', async () => ({ x: 0, y: 350, width: 390, height: 136 })],
  ['f7', 'index.html#/profil', sous('Mes badges', 14, 136)],
  ['f8', 'index.html#/guides', async () => ({ x: 0, y: 0, width: 390, height: 262 })],
];
const APP = [['iphone', 390, 844, 3], ['ipad', 820, 1180, 2]];
(async () => {
  const b = await chromium.launch();
  for (const [nom, w, h, dpr] of APP) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: true });
    await c.route(/goatcounter|supabase\.co|gta6facile\.fr/, (r) => r.abort());
    await c.addInitScript((G) => { if (!localStorage.getItem('gf:demo')) for (const [k, v] of Object.entries(G)) localStorage.setItem(k, v); }, G);
    const p = await c.newPage();
    for (const [id, u, prep] of S) {
      if (process.env.SEULES && !process.env.SEULES.split(',').includes(id)) continue;
      await p.goto('http://localhost:8794/' + u); await p.waitForTimeout(1800);
      if (prep) await prep(p);
      // la barre de défilement et le curseur de saisie n'apparaissent jamais sur les captures
      await p.addStyleTag({ content: '::-webkit-scrollbar{display:none}*{caret-color:transparent!important}' });
      await p.screenshot({ path: `${OUT}/${nom}-${id}.png` });
    }
    if (nom === 'iphone') for (const [id, u, zone] of F) {
      await p.goto('http://localhost:8794/' + u); await p.waitForTimeout(1600);
      await p.addStyleTag({ content: '::-webkit-scrollbar{display:none}*{caret-color:transparent!important}' });
      const z = await zone(p), f = `${OUT}/frag-${id}.png`; if (z.screenshot) await z.screenshot({ path: f }); else await p.screenshot({ path: f, clip: z });
    }
    await c.close();
  }
  await b.close(); srv.close(); console.log('captures brutes :', fs.readdirSync(OUT).length);
})();
