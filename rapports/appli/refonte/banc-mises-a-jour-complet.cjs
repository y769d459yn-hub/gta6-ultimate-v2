// Banc complet (23/12) : banc-mises-a-jour.cjs + ancienne version installée, photo modifiée, reprise après coupure,
// redémarrage hors ligne, reconnexion, mise à jour du store, favoris et progression conservés.
// Banc d'essai des mises à jour distantes : modules natifs simulés (Contenu, Preferences), serveur gta6facile.fr simulé.
// Utilisation : app/www servi sur http://localhost:8765 (python3 -m http.server), après build + app-bundle + app-contenu ; node banc-mises-a-jour.cjs <racine du dépôt>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const WT = process.argv[2], DOCS = path.join(WT, 'docs'), WWW = path.join(WT, 'app/www');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const M0 = JSON.parse(fs.readFileSync(path.join(DOCS, 'appli/contenu/manifeste.json')));
const E = JSON.parse(fs.readFileSync(path.join(WWW, 'assets/contenu-manifeste.json')));
// publication simulée du site
function paquet(version, modifs) {
  const m = JSON.parse(JSON.stringify(M0)); m.version = version; const srv = {};
  for (const [rel, b] of Object.entries(modifs.fichiers || {})) { m.fichiers[rel] = { sha256: sha(b), taille: b.length }; if (/\.html$/.test(rel)) m.fichiers[rel].src = 'appli/contenu/pages/' + rel; srv[rel] = b; }
  for (const rel of modifs.retires || []) delete m.fichiers[rel];
  return { m, srv };
}
const lireDocs = (rel) => fs.readFileSync(path.join(fs.existsSync(path.join(DOCS, 'appli/contenu/pages', rel)) ? path.join(DOCS, 'appli/contenu/pages') : DOCS, rel));
const page = 'actualites/bande-annonce-1/index.html', veh = 'vehicules/obey-8f-drafter/index.html', ret = Object.keys(E.fichiers).find((r) => /^glitchs\/.+\/index\.html$/.test(r)) || 'a-propos/index.html';
const ui = JSON.parse(lireDocs('data/ui-donnees.json')); const code0 = ui.codes && ui.codes[0] && (ui.codes[0].n || ui.codes[0].t); if (ui.codes && ui.codes[0]) { const k = ui.codes[0].n ? 'n' : 't'; ui.codes[0][k] = 'CODE MODIFIÉ À DISTANCE'; }
const v0 = ui.vehicules.find((v) => v.s === 'obey-8f-drafter'), nv = Object.assign({}, v0, { s: 'essai-nouvelle-fiche', n: 'Essai Nouvelle fiche essai', f: 'Essai', m: 'Nouvelle fiche essai' }); ui.vehicules.push(nv);
const sup = ui.vehicules.find((v) => v.s !== 'obey-8f-drafter' && v.s !== 'essai-nouvelle-fiche'); ui.vehicules = ui.vehicules.filter((v) => v !== sup);
const nvPage = Buffer.from(lireDocs(veh).toString().replaceAll('obey-8f-drafter', 'essai-nouvelle-fiche').replace(/<h1([^>]*)>([^<]*)/, '<h1$1>Nouvelle fiche essai'));
const nvImg = fs.readFileSync(path.join(WWW, 'catalogue/obey-8f-drafter.webp'));
const P1 = paquet(Number(String(E.version).slice(0, 8) + '235900'), { fichiers: {
  [page]: Buffer.from(lireDocs(page).toString().replace(/<h1([^>]*)>([^<]*)/, '<h1$1>TITRE MODIFIÉ À DISTANCE')),
  'data/ui-donnees.json': Buffer.from(JSON.stringify(ui)),
  'catalogue/nouvelle-image-essai.webp': nvImg,
  'vehicules/essai-nouvelle-fiche/index.html': nvPage,
  'catalogue/obey-8f-drafter.webp': fs.readFileSync(path.join(WWW, 'catalogue/pegassi-bati-801.webp')),
}, retires: [ret] });
let SERVI = 'paquet', SERVEUR = P1, coupe = null, faux = null; const vus = [];

(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 393, height: 852 } });
  let HL = false;
  await ctx.route('https://gta6facile.fr/**', async (r) => {
    if (HL) return r.abort('internetdisconnected');
    const u = new URL(r.request().url()).pathname.slice(1); vus.push(u);
    if (u === 'appli/contenu/manifeste.json') return r.fulfill({ body: JSON.stringify(SERVEUR.m), contentType: 'application/json' });
    const rel = u.replace(/^appli\/contenu\/pages\//, '');
    if (coupe && coupe.test(rel)) return r.abort('connectionreset');
    let b = SERVEUR.srv[rel]; if (!b) { try { b = lireDocs(rel); } catch (e) { return r.fulfill({ status: 404, body: '' }); } }
    if (faux && faux.test(rel)) b = Buffer.concat([b.subarray(0, b.length - 1), Buffer.from('#')]);
    return r.fulfill({ body: b });
  });
  await ctx.route('http://localhost:8765/**', async (r) => { // sert la version retenue par le module natif simulé (comme le serveur local de Capacitor)
    const u = new URL(r.request().url()); let rel = decodeURIComponent(u.pathname.slice(1)) || 'index.html'; if (rel.endsWith('/')) rel += 'index.html';
    const st = SERVI;
    const v = ST.dossiers[st]; if (v && v[rel] !== undefined) return r.fulfill({ body: v[rel], contentType: /\.html$/.test(rel) ? 'text/html' : /\.json$/.test(rel) ? 'application/json' : undefined });
    return r.continue();
  });
  // dossiers natifs (côté Node, partagés entre les « démarrages »)
  const ST = { dossiers: { paquet: {} }, retenu: 'paquet' };
  await ctx.exposeBinding('__ct', async (_, op, a) => {
    if (op === 'etat') return { servi: a.servi, retenu: ST.retenu, versions: Object.keys(ST.dossiers).filter((x) => x !== 'paquet') };
    if (op === 'preparer') { ST.dossiers[a.version] = Object.assign({}, a.depuis === 'paquet' ? {} : ST.dossiers[a.depuis] || {}); return {}; }
    if (op === 'ecrire') { ST.dossiers[a.version][a.chemin] = a.texte; return {}; }
    if (op === 'telecharger') {
      if (coupe && coupe.test(a.chemin)) throw new Error('connexion interrompue');
      const b = SERVEUR.srv[a.chemin] || lireDocs(a.chemin); if (sha(b) !== a.sha256 || b.length !== a.taille) throw new Error('empreinte image');
      ST.dossiers[a.version][a.chemin] = b; return {};
    }
    if (op === 'activer') { ST.retenu = a.version; return {}; }
    if (op === 'supprimer') { delete ST.dossiers[a.version]; return {}; }
  });
  await ctx.addInitScript(() => {
    localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1');
    if (!sessionStorage.getItem('mock:servi')) sessionStorage.setItem('mock:servi', localStorage.getItem('mock:retenu') || 'paquet'); // démarrage : sert la version retenue
    localStorage.setItem('mock:servi', JSON.stringify(sessionStorage.getItem('mock:servi')));
    const servi = sessionStorage.getItem('mock:servi');
    const rien = new Proxy({}, { get: () => async () => ({ remove() {} }) });
    const ct = { etat: () => window.__ct('etat', { servi }), preparer: (a) => window.__ct('preparer', a), ecrire: (a) => window.__ct('ecrire', a), telecharger: (a) => window.__ct('telecharger', a),
      activer: async (a) => { await window.__ct('activer', a); localStorage.setItem('mock:retenu', a.version); return {}; }, supprimer: (a) => window.__ct('supprimer', a) };
    const pref = { get: async ({ key }) => ({ value: localStorage.getItem('pref:' + key) }), set: async ({ key, value }) => { localStorage.setItem('pref:' + key, value); return {}; } };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({ Contenu: ct, Preferences: pref, Network: { getStatus: async () => ({ connected: localStorage.getItem('mock:hl') !== '1', connectionType: 'wifi' }), addListener: async () => ({ remove() {} }) } }, { get: (o, k) => o[k] || rien }) };
  });
  const etat = (p) => p.evaluate(async () => { const e = await window.natifContenu.etat(); return { actif: e.actif, precedent: e.precedent, echec: JSON.parse(localStorage.getItem('pref:contenu.etat') || '{}').dernierEchec }; });
  const demarrer = async (h = 'index.html#/accueil') => { SERVI = ST.retenu; const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); await p.goto('http://localhost:8765/' + h); await p.waitForTimeout(1500); p.errs = errs; return p; };
  const verifier = (p) => p.evaluate(() => window.natifContenu.verifier()); // vérification manuelle (bouton des Paramètres)
  // vérification automatique réelle (au démarrage) : intervalle de vérification remis à zéro, démarrage confirmé (> 4 s), puis redémarrage
  const auto = async (p) => { await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('pref:contenu.etat')); s.verif = 0; localStorage.setItem('pref:contenu.etat', JSON.stringify(s)); }); await p.waitForTimeout(4600); await p.close(); const q = await demarrer(); await q.waitForTimeout(1500); return q; };
  const R = [];
  let EMB = null; // manifeste embarqué d'une version du store plus récente
  await ctx.route('http://localhost:8765/assets/contenu-manifeste.json', (r) => EMB ? r.fulfill({ body: JSON.stringify(EMB), contentType: 'application/json' }) : r.continue());
  const GRAINES = { 'lg:missions': JSON.stringify({ 'the-chase': 1 }), 'lg:done': JSON.stringify(['the-chase']), 'lg:carte-trouves': JSON.stringify(['o-flamingo-001']), 'gf:favoris': JSON.stringify(['vehicules/obey-8f-drafter/']) };
  const cles = (p) => p.evaluate((K) => Object.fromEntries(K.map((k) => [k, localStorage.getItem(k)])), Object.keys(GRAINES));
  { const q = await demarrer(); await q.evaluate((G) => { for (const [k, v] of Object.entries(G)) localStorage.setItem(k, v); }, GRAINES); await q.close(); }
  let AVANT = null; { const q = await demarrer(); AVANT = await cles(q); await q.close(); }
  // 1. coupure réseau pendant le téléchargement : rien n'est activé, le dossier partiel est effacé
  coupe = /^catalogue\/nouvelle-image-essai\.webp$/;
  let p = await demarrer(); await verifier(p); let e = await etat(p);
  R.push(['Coupure réseau pendant le téléchargement', e.actif === null && !!e.echec && Object.keys(ST.dossiers).length === 1 && ST.retenu === 'paquet', JSON.stringify(e.echec && e.echec.raison)]);
  await p.close();
  // 2. fichier altéré (empreinte fausse) : refusé
  coupe = null; faux = /^data\/ui-donnees\.json$/; SERVEUR = paquet(P1.m.version + 1, { fichiers: Object.fromEntries(Object.entries(P1.srv)), retires: [ret] });
  p = await demarrer(); await verifier(p); e = await etat(p);
  R.push(['Fichier altéré refusé', e.actif === null && ST.retenu === 'paquet' && !!e.echec, JSON.stringify(e.echec && e.echec.raison)]);
  await p.close();
  // 3. publication normale : modification de page, de données, nouvelle image, page retirée
  faux = null; SERVEUR = paquet(P1.m.version + 2, { fichiers: Object.fromEntries(Object.entries(P1.srv)), retires: [ret] });
  p = await demarrer(); await verifier(p); e = await etat(p); const v3 = 'v' + SERVEUR.m.version;
  R.push(['Téléchargement complet et activation au prochain démarrage', e.actif === SERVEUR.m.version && ST.retenu === v3, Object.keys(ST.dossiers[v3] || {}).join(', ')]);
  await p.close();
  p = await demarrer(page); const t = await p.$eval('h1', (x) => x.textContent);
  R.push(['Page modifiée affichée', /MODIFIÉ À DISTANCE/.test(t), t.slice(0, 50)]);
  await p.goto('http://localhost:8765/index.html#/codes'); await p.waitForTimeout(1200); const c = await p.content();
  R.push(['Donnée modifiée (écran Codes de la nouvelle interface)', c.includes('CODE MODIFIÉ À DISTANCE'), '']);
  await p.goto('http://localhost:8765/index.html#/vehicules'); await p.waitForTimeout(1200); await p.fill('input[type=search]', 'Nouvelle fiche essai'); await p.waitForTimeout(600);
  R.push(['Nouvelle fiche dans la liste', (await p.$$eval('.vc .nm', (L) => L.map((x) => x.textContent))).includes('Nouvelle fiche essai'), '']);
  await p.fill('input[type=search]', sup.n); await p.waitForTimeout(600);
  R.push(['Fiche supprimée absente de la liste', !(await p.$$eval('.vc .nm', (L) => L.map((x) => x.textContent))).includes(sup.m), sup.n]);
  await p.goto('http://localhost:8765/vehicules/essai-nouvelle-fiche/index.html'); await p.waitForTimeout(1200);
  R.push(['Nouvelle page de fiche ouverte', /Nouvelle fiche essai/.test(await p.$eval('h1', (x) => x.textContent)), '']);
  R.push(['Nouvelle image reçue', !!(ST.dossiers[v3] || {})['catalogue/nouvelle-image-essai.webp'], '']);
  await p.goto('http://localhost:8765/' + ret); await p.waitForTimeout(1500);
  R.push(['Page retirée du site : renvoi vers la rubrique', !p.url().endsWith(ret), p.url().replace('http://localhost:8765/', '')]);
  await p.goto('http://localhost:8765/' + veh); await p.waitForTimeout(5000); e = await etat(p);
  R.push(['Version confirmée (démarrage sans erreur)', JSON.parse(await p.evaluate(() => localStorage.getItem('pref:contenu.etat'))).essai === null, '']);
  await p.close();
  // 4. retour arrière : une nouvelle version qui ne démarre pas correctement (3 démarrages non confirmés) → version précédente
  SERVEUR = paquet(P1.m.version + 3, { fichiers: Object.assign({}, P1.srv, { [veh]: Buffer.from(lireDocs(veh).toString().replace(/<h1([^>]*)>([^<]*)/, '<h1$1>VERSION DÉFECTUEUSE')) }), retires: [ret] });
  p = await demarrer(); await verifier(p); await p.close(); const v4 = 'v' + SERVEUR.m.version;
  const ok4 = ST.retenu === v4;
  for (let i = 0; i < 3; i++) { SERVI = ST.retenu; const q = await ctx.newPage(); await q.goto('http://localhost:8765/index.html#/accueil'); await q.waitForTimeout(600); await q.close(); } // fermée avant confirmation (4 s)
  p = await demarrer(); e = await etat(p);
  R.push(['Retour arrière après démarrages non confirmés', ok4 && ST.retenu === v3 && e.actif === P1.m.version + 2 && !!e.echec, `retenu ${ST.retenu}, échec ${e.echec && e.echec.raison}`]);
  R.push(['Version défectueuse non retentée', (await verifier(p), ST.retenu === v3), '']);
  await p.close();
  // 5. photo modifiée reçue et servie (publication P1)
  p = await demarrer('catalogue/obey-8f-drafter.webp'); const taille = (await p.evaluate(async () => (await (await fetch('/catalogue/obey-8f-drafter.webp')).arrayBuffer()).byteLength));
  R.push(['Photo modifiée servie', taille === P1.srv['catalogue/obey-8f-drafter.webp'].length, `${taille} octets`]); await p.close();
  // 6. coupure puis reconnexion : la même version est reprise (après l'intervalle), pas abandonnée
  SERVEUR = paquet(P1.m.version + 5, { fichiers: Object.assign({}, P1.srv, { [page]: Buffer.from(lireDocs(page).toString().replace(/<h1([^>]*)>([^<]*)/, '<h1$1>REPRISE APRÈS COUPURE')) }), retires: [ret] });
  coupe = /^actualites\/bande-annonce-1\/index\.html$/;
  p = await demarrer(); await verifier(p); e = await etat(p); const coupeOk = e.actif === P1.m.version + 2 && !!e.echec;
  coupe = null; p = await auto(p); e = await etat(p); const pasTropTot = e.actif === P1.m.version + 2; // retenté trop tôt : non
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('pref:contenu.etat')); s.dernierEchec.le -= 2 * 3600e3; localStorage.setItem('pref:contenu.etat', JSON.stringify(s)); });
  await p.close(); p = await demarrer(); p = await auto(p); e = await etat(p);
  R.push(['Reprise après coupure et reconnexion', coupeOk && pasTropTot && e.actif === P1.m.version + 5, `actif ${e.actif}`]);
  await p.waitForTimeout(5000); await p.close();
  // 6 bis. trois essais interrompus : plus de nouvel essai automatique, mais la vérification manuelle relance le téléchargement
  SERVEUR = paquet(P1.m.version + 6, { fichiers: Object.assign({}, SERVEUR.srv, { [page]: Buffer.from(lireDocs(page).toString().replace(/<h1([^>]*)>([^<]*)/, '<h1$1>REPRISE APRÈS 3 ÉCHECS')) }), retires: [ret] }); // la page coupée change : elle doit être retéléchargée
  coupe = /^actualites\/bande-annonce-1\/index\.html$/;
  p = await demarrer(); for (let i = 0; i < 3; i++) await verifier(p); e = await etat(p); const trois = e.echec && e.echec.version === P1.m.version + 6 && e.echec.essais === 3 && e.actif === P1.m.version + 5;
  coupe = null; await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('pref:contenu.etat')); s.dernierEchec.le -= 2 * 3600e3; localStorage.setItem('pref:contenu.etat', JSON.stringify(s)); });
  p = await auto(p); e = await etat(p); const autoBloque = e.actif === P1.m.version + 5;
  R.push(['Après 3 échecs : plus de nouvel essai automatique', trois && autoBloque, `essais ${e.echec && e.echec.essais}, actif ${e.actif}`]);
  await verifier(p); const e6 = await etat(p); await p.waitForTimeout(4600); await p.close(); // téléchargement terminé : activé au prochain démarrage
  p = await demarrer(); e = await etat(p); const h6 = await p.$eval('h1', (x) => x.textContent).catch(() => '');
  R.push(['Après 3 échecs : relance manuelle réussie', e.actif === P1.m.version + 6 && (!e6.echec || e6.echec.version !== P1.m.version + 6 || e6.echec.essais === 3), `actif ${e.actif}`]); await p.waitForTimeout(5000); await p.close();
  // 7. redémarrage hors ligne : dernière version téléchargée affichée, sans erreur
  HL = true; p = await demarrer(page); await p.evaluate(() => localStorage.setItem('mock:hl', '1')); await p.close();
  p = await demarrer(page); const h = await p.$eval('h1', (x) => x.textContent);
  R.push(['Redémarrage hors ligne', /REPRISE APRÈS 3 ÉCHECS/.test(h) && !p.errs.length, h.slice(0, 40) + (p.errs.length ? ' · ' + p.errs[0] : '')]);
  await verifier(p); e = await etat(p); R.push(['Hors ligne : aucune tentative, contenu gardé', e.actif === P1.m.version + 6, `actif ${e.actif}, retenu ${ST.retenu}`]); await p.close();
  HL = false; p = await demarrer(); await p.evaluate(() => localStorage.removeItem('mock:hl')); await p.close();
  // 8. favoris et progression intacts après toutes les mises à jour
  p = await demarrer(); const APRES = await cles(p); await p.close();
  R.push(['Favoris et progression conservés', JSON.stringify(AVANT) === JSON.stringify(APRES), JSON.stringify(APRES).slice(0, 120)]);
  // 9. installation d'une version du store au contenu plus récent : le contenu téléchargé plus ancien est abandonné
  EMB = Object.assign({}, E, { version: P1.m.version + 9 });
  p = await demarrer(); await p.close(); p = await demarrer(page); const h9 = await p.$eval('h1', (x) => x.textContent); e = await etat(p);
  R.push(['Store plus récent : contenu livré repris', ST.retenu === 'paquet' && e.actif === null && !/REPRISE|MODIFIÉ/.test(h9), `retenu ${ST.retenu}, h1 ${h9.slice(0, 30)}`]);
  await verifier(p); e = await etat(p); R.push(['Ancienne publication du site ignorée', e.actif === null && ST.retenu === 'paquet', '']);
  const APRES9 = await cles(p); R.push(['Favoris et progression après mise à jour du store', JSON.stringify(AVANT) === JSON.stringify(APRES9), '']); await p.close();
  for (const [n, ok, d] of R) console.log((ok ? 'OK  ' : 'ÉCHEC ') + n + (d ? ' — ' + d : ''));
  await br.close();
})();
