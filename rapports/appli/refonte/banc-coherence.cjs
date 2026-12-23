// Banc de cohérence de l'appli (23/12) : contrôles de SENS que les bancs de mise en page ne voyaient pas (démontré par une copie piégée).
//  1. Compteurs affichés = données = éléments listés (véhicules, armes, missions principales / facultatives).
//  2. Onglets : chaque onglet ouvre l'écran attendu (bonne adresse, écran différent de celui d'une adresse inconnue, contenu présent).
//  3. Images des listes : toutes chargées (liste entièrement parcourue, chargement différé compris) ; images de fiche chargées.
//  4. Association photo / véhicule, partie TECHNIQUE seulement : chaque vignette porte le nom de son véhicule, et deux véhicules
//     différents n'ont jamais un fichier image identique (empreinte SHA-1), sauf partages justifiés listés ci-dessous.
//     L'identification VISUELLE (bonne variante, couleur, livrée) n'est pas automatisable de façon fiable : contrôle humain obligatoire
//     pour toute nouvelle association (règle du 17/12).
//  5. Fiches ouvertes par les bancs : l'identifiant existe dans les données et la fiche affiche le bon nom (garde contre « #/a/pistolet »).
// Usage : node banc-coherence.cjs [url de base]   (code de sortie 1 en cas d'anomalie)
const { chromium } = require('playwright');
const crypto = require('crypto');
const B = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
// Partages d'image justifiés (même modèle ou visuel représentatif annoncé) : à compléter seulement après contrôle visuel.
const PARTAGES_VALIDES = [['buckingham-windsor', 'buckingham-windsor-drop'], ['hauners-p-996-lazer', 'jets-militaires']].map((p) => p.sort().join('|'));
const FICHES_BANCS = ['#/a/38', '#/a/baseball-bat', '#/v/obey-8f-drafter', '#/m/prologue'];
const ko = []; const ok = []; const note = (b, m) => (b ? ok : ko).push(m);
(async () => {
  const br = await chromium.launch(); const c = await br.newContext({ viewport: { width: 440, height: 956 }, isMobile: true, hasTouch: true });
  await c.addInitScript(() => localStorage.setItem('gf:bienvenue', '1'));
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const go = async (h) => { await p.goto(B + 'index.html' + h); await p.waitForTimeout(900); };
  await go('#/');
  const D = await p.evaluate(async () => { const d = await (await fetch('data/ui-donnees.json')).json(); return { v: d.vehicules.map((x) => ({ s: x.s, n: x.n, im: x.im, ip: x.ip })), a: d.armes.map((x) => ({ id: x.id, n: x.n })), m: d.missions.map((x) => ({ id: x.id, n: x.n, fac: !!x.fac })) }; });
  const num = (t, re) => { const m = t.match(re); return m ? +m[1].replace(/\D/g, '') : null; };
  // 1. compteurs
  await go('#/vehicules');
  let t = await p.evaluate(() => document.querySelector('#app').innerText);
  let n = await p.evaluate(() => document.querySelectorAll('#app a.vc[href^="#/v/"]').length);
  const nv = num(t, /([\d\s\u202f]+) fiches/);
  note(nv === D.v.length && n === D.v.length, `compteur véhicules : affiché ${nv}, données ${D.v.length}, cartes ${n}`);
  await go('#/armes');
  t = await p.evaluate(() => document.querySelector('#app').innerText);
  n = await p.evaluate(() => document.querySelectorAll('#app a.vc[href^="#/a/"]').length);
  const na = num(t, /(\d+) modèles/);
  note(na === D.a.length && n === D.a.length, `compteur armes : affiché ${na}, données ${D.a.length}, cartes ${n}`);
  await go('#/missions');
  t = await p.evaluate(() => document.querySelector('#app').innerText);
  const mh = num(t, /(\d+) étapes de l.histoire/), mf = num(t, /(\d+) facultatives/);
  const dh = D.m.filter((x) => !x.fac).length, df = D.m.filter((x) => x.fac).length;
  note(mh === dh && mf === df, `compteur missions : affiché ${mh} + ${mf}, données ${dh} + ${df}`);
  // 2. onglets
  await go('#/zz-ecran-inconnu'); const inconnu = await p.evaluate(() => document.querySelector('#app').innerText.slice(0, 400));
  await go('#/');
  const tabs = await p.evaluate(() => [...document.querySelectorAll('a[data-tab]')].map((a) => [a.getAttribute('href'), a.innerText.trim()]));
  const ATTENDU = { Accueil: '#/', Carte: 'carte/index.html', Chercher: '#/recherche', Guides: '#/guides', Profil: '#/profil' };
  note(Object.keys(ATTENDU).every((k) => tabs.some(([, l]) => l === k)), `onglets présents : ${tabs.map((x) => x[1]).join(', ')}`);
  for (const [href, lab] of tabs) {
    // « Guides » mémorise la dernière rubrique ouverte (comportement voulu) : seules les rubriques de guides connues sont admises
    const okCible = lab === 'Guides' ? /^#\/(guides|missions|vehicules|armes|codes|astuces|collections|secrets|garage|arsenal|encyclopedie|lieux)$/.test(href) : href === ATTENDU[lab];
    if (ATTENDU[lab] && !okCible) { note(false, `onglet « ${lab} » : cible ${href}, attendu ${ATTENDU[lab]}`); continue; }
    if (!href.startsWith('#')) { const st = await p.evaluate(async (u) => (await fetch(u)).status, href); note(st === 200, `onglet « ${lab} » : ${href} → ${st}`); continue; }
    await go('#/'); await p.click(`a[data-tab][href="${href}"]`); await p.waitForTimeout(900);
    const r = await p.evaluate(() => ({ h: location.hash || '#/', t: document.querySelector('#app').innerText.slice(0, 400), n: document.querySelector('#app').innerText.length }));
    note(r.h === href && r.n > 80 && (href === '#/' || r.t !== inconnu), `onglet « ${lab} » : adresse ${r.h}, ${r.n} caractères${r.t === inconnu && href !== '#/' ? ', écran identique à une adresse inconnue' : ''}`);
  }
  // 3. images des listes (parcours complet pour déclencher le chargement différé)
  for (const [h, sel] of [['#/vehicules', 'a.vc img'], ['#/armes', 'a.vc img']]) {
    await go(h);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await p.waitForTimeout(800);
    const bad = await p.evaluate(async (s) => { const out = []; for (const i of document.querySelectorAll('#app ' + s)) { const u = i.getAttribute('src'); if (!u) { out.push('(sans src)'); continue; } const r = await fetch(u, { method: 'HEAD' }).catch(() => null); if (!r || !r.ok || (i.complete && i.naturalWidth === 0)) out.push(u); } return out; }, sel);
    note(!bad.length, `images de la liste ${h} : ${bad.length} manquante(s)${bad.length ? ' — ' + bad.slice(0, 5).join(', ') : ''}`);
  }
  // 4. association photo / véhicule (technique)
  await go('#/vehicules');
  const cartes = await p.evaluate(() => [...document.querySelectorAll('#app a.vc[href^="#/v/"]')].map((a) => [a.getAttribute('href').slice(4), (a.querySelector('img') || {}).getAttribute ? a.querySelector('img').getAttribute('src') : null]));
  const nomFaux = cartes.filter(([s, u]) => u && !u.split('/').pop().startsWith(s + '.'));
  note(!nomFaux.length, `vignettes au nom d'un autre véhicule : ${nomFaux.length}${nomFaux.length ? ' — ' + nomFaux.slice(0, 5).map((x) => x.join(' → ')).join(' ; ') : ''}`);
  const H = new Map();
  for (const v of D.v) for (const u of [v.im, v.ip, `assets/vg/${v.s}.webp`].filter(Boolean)) {
    const b = await p.evaluate(async (x) => { const r = await fetch(x); if (!r.ok) return null; return [...new Uint8Array(await r.arrayBuffer())]; }, u);
    if (!b) continue; const k = crypto.createHash('sha1').update(Buffer.from(b)).digest('hex');
    (H.get(k) || H.set(k, new Set()).get(k)).add(v.s);
  }
  const doublons = [...H.values()].filter((s) => s.size > 1).map((s) => [...s].sort().join('|')).filter((k) => !PARTAGES_VALIDES.includes(k));
  note(!doublons.length, `même image pour des véhicules différents (hors partages justifiés) : ${doublons.length}${doublons.length ? ' — ' + doublons.slice(0, 5).join(' ; ') : ''}`);
  // 5. fiches utilisées par les bancs : identifiant connu et bon nom affiché
  for (const h of FICHES_BANCS) {
    const [, k, id] = h.split('/'); const L = k === 'a' ? D.a : k === 'v' ? D.v : D.m; const e = L.find((x) => (x.id || x.s) === id);
    if (!e) { note(false, `fiche ${h} : identifiant absent des données`); continue; }
    await go(h); const tt = await p.evaluate(() => document.querySelector('#app').innerText);
    const nm = e.n.replace(/^[A-Z][\w-]+ /, ''); note(tt.toLowerCase().includes(nm.toLowerCase()), `fiche ${h} : nom « ${e.n} » ${tt.toLowerCase().includes(nm.toLowerCase()) ? 'affiché' : 'ABSENT'}`);
    const im = await p.evaluate(() => [...document.querySelectorAll('#app img')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')));
    note(!im.length, `fiche ${h} : images non chargées ${im.length}`);
  }
  note(!errs.length, `erreurs JS : ${errs.length}${errs.length ? ' — ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''}`);
  for (const m of ok) console.log('OK  ' + m); for (const m of ko) console.log('KO  ' + m);
  console.log(`${ok.length + ko.length} contrôles, ${ko.length} anomalie(s)`);
  await br.close(); process.exit(ko.length ? 1 : 0);
})();
