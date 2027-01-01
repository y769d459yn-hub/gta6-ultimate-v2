// Complément 7-9, points 7 à 10 (site) : catalogues véhicules et armes.
// Cœur (focus conservé, aria-pressed, annonce), cibles ≥ 44 px, état conservé par catalogue (aller-retour fiche → carte → retour),
// prix inconnu jamais traité comme zéro, apparition jamais garantie sans confirmation, « Modèle de référence » pour les armes.
// Usage : NODE_PATH=/opt/node-tools/node_modules node app/scripts-ci/essai-l7-catalogues.cjs docs [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [ROOT = 'docs', W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || ''); r.end(d); }); });
const res = []; const ok = (c, m) => { res.push(!!c); console.log((c ? '✓ ' : '✗ ') + m); };
srv.listen(0, async () => {
  const w = +W, h = +H, base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900, ...(process.env.VIDEO ? { recordVideo: { dir: process.env.VIDEO, size: { width: w, height: h } } } : {}) }); const p = await c.newPage();
  const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const att = (ms) => p.waitForTimeout(ms);

  // ---------- 7. cœur : focus conservé, état annoncé ----------
  await p.goto(base + 'vehicules/'); await att(1200);
  const coeur = p.locator('.gfc-fav').first(); await coeur.focus(); await p.keyboard.press('Enter'); await att(300);
  const f1 = await p.evaluate(() => { const a = document.activeElement, t = document.querySelector('.toast'); return { surCoeur: !!a && a.classList.contains('gfc-fav'), pressed: a && a.getAttribute('aria-pressed'), annonce: t && !t.hidden && t.getAttribute('role') === 'status' ? t.textContent.trim() : '' }; });
  ok(f1.surCoeur && f1.pressed === 'true' && /favoris/i.test(f1.annonce), `cœur : focus conservé, aria-pressed=true, annonce « ${f1.annonce} »`);
  await p.keyboard.press('Enter'); await att(200);
  ok(await p.evaluate(() => document.activeElement.classList.contains('gfc-fav') && document.activeElement.getAttribute('aria-pressed') === 'false'), 'cœur : second appui, retiré, focus toujours sur le cœur');

  // ---------- 7. cibles ≥ 44 px (catalogues) ----------
  for (const pg of ['vehicules/', 'armes/']) {
    await p.goto(base + pg); await att(1000);
    const petits = await p.evaluate(() => { const out = []; (document.querySelector('main') || document.body).querySelectorAll('button, a[href], select, input:not([type=hidden])').forEach((e) => { if (!e.offsetParent || e.closest('.crumbs, p, .prose')) return; const r = e.getBoundingClientRect(); if (!r.width || r.top > innerHeight * 3) return; const lb = e.closest('label'); const rr = lb ? lb.getBoundingClientRect() : r; if (rr.width < 44 || rr.height < 44) out.push((e.className || e.tagName) + ' ' + Math.round(rr.width) + '×' + Math.round(rr.height)); }); return out; });
    ok(!petits.length, `${pg} : toutes les cibles ≥ 44 × 44 px (hors fil d’Ariane commun au site) ${petits.slice(0, 4).join(' | ')}`);
  }

  // ---------- 7/10. véhicules : mode, recherche, tri et filtres conservés (fiche → carte → retour) ----------
  await p.goto(base + 'vehicules/'); await att(1000);
  await p.click('[data-gfc-mode="galerie"]'); await p.fill('[data-search]', 'bravado'); await att(300);
  await p.selectOption('[data-vtri]', 'nom'); await att(200);
  await p.click('[data-gfc-fil]'); await att(300); await p.click('.gfc-panneau [data-vtoggle="photo"]'); await att(200); await p.click('.gfc-panneau [data-gfc-ok]'); await att(300);
  const e0 = await p.evaluate(() => ({ url: location.search, mode: document.querySelector('.gfcat').dataset.cmode, q: document.querySelector('[data-search]').value, photo: document.querySelector('[data-vtoggle="photo"]').getAttribute('aria-pressed'), n: document.querySelector('[data-vcount]').textContent }));
  const lien = await p.evaluate(() => { const a = [...document.querySelectorAll('.card:not([hidden]) a[href*="vehicules/"]')].find((x) => x.offsetParent); return a && a.href; });
  await p.goto(lien); await att(800);
  const carte = await p.evaluate(() => { const a = document.querySelector('a[href*="carte/?focus="]'); return a && a.href; });
  if (carte) { await p.goto(carte); await att(1500); await p.goBack(); await att(600); }
  await p.goBack(); await att(1200);
  const e1 = await p.evaluate(() => ({ url: location.search, mode: document.querySelector('.gfcat').dataset.cmode, q: document.querySelector('[data-search]').value, photo: document.querySelector('[data-vtoggle="photo"]').getAttribute('aria-pressed'), n: document.querySelector('[data-vcount]').textContent, bouton: (document.querySelector('[data-gfc-fil]') || {}).textContent }));
  ok(e1.mode === 'galerie' && e1.q === e0.q && e1.photo === 'true' && e1.n === e0.n && /1/.test(e1.bouton), `véhicules : retour fiche${carte ? ' → carte' : ''} → catalogue, état retrouvé (${e1.mode}, « ${e1.q} », tri, filtre photo, ${e1.n}, bouton « ${e1.bouton.trim()} »)`);
  await p.goto(base + 'vehicules/'); await att(900);
  ok(await p.evaluate(() => document.querySelector('[data-vtoggle="photo"]').getAttribute('aria-pressed') === 'false' && !document.querySelector('[data-search]').value), 'véhicules : nouvelle adresse (lien) → pas d’ancien filtre imposé');

  // ---------- 7/10. armes : recherche, famille et tri conservés ----------
  await p.goto(base + 'armes/'); await att(1000);
  await p.click('[data-ar-fam="Pistolets et revolvers"]'); await p.fill('[data-ar-q]', 'pist'); await p.selectOption('[data-ar-tri]', 'prix'); await att(400);
  const a0 = await p.evaluate(() => ({ fam: (document.querySelector('[data-ar-fam][aria-pressed="true"]') || {}).dataset?.arFam, q: document.querySelector('[data-ar-q]').value, tri: document.querySelector('[data-ar-tri]').value, n: (document.querySelector('.gfc-res span') || {}).textContent }));
  const la = await p.evaluate(() => { const a = [...document.querySelectorAll('[data-ar-item]:not([hidden]) .ar-n a')].find((x) => x.offsetParent); return a && a.href; });
  await p.goto(la); await att(700); await p.goBack(); await att(1200);
  const a1 = await p.evaluate(() => ({ fam: (document.querySelector('[data-ar-fam][aria-pressed="true"]') || {}).dataset?.arFam, q: document.querySelector('[data-ar-q]').value, tri: document.querySelector('[data-ar-tri]').value, n: (document.querySelector('.gfc-res span') || {}).textContent }));
  ok(a1.fam === a0.fam && a1.q === a0.q && a1.tri === 'prix' && a1.n === a0.n, `armes : retour fiche → catalogue, recherche, famille et tri retrouvés (${a1.fam}, « ${a1.q} », ${a1.tri}, ${a1.n})`);
  // prix inconnu jamais « le moins cher »
  const tri = await p.evaluate(() => { const L = [...document.querySelectorAll('[data-ar-item]:not([hidden])')].map((li) => Number(li.dataset.prix) || 0); const i0 = L.indexOf(0); return { L: L.slice(0, 6), ok: i0 === -1 || L.slice(i0).every((x) => x === 0) }; });
  ok(tri.ok, `armes : tri par prix croissant, prix inconnus en dernier (${tri.L.join(', ')}…)`);
  // compteurs : un identifiant compté une fois
  ok(await p.evaluate(() => { const ids = [...document.querySelectorAll('[data-ar-list] [data-ar-item]')].map((li) => li.dataset.id); return new Set(ids).size === ids.length; }), 'armes : chaque modèle n’apparaît qu’une fois (identifiants logiques uniques)');

  // ---------- 8. apparition jamais garantie sans confirmation ----------
  await p.goto(base + 'vehicules/pegassi-tempesta/'); await att(700);
  // intégration 1-9 : le texte source ne promet plus l'apparition (« a été vue garée ici ») ; toute garantie restante d'un repère
  // non confirmé doit être présentée comme une indication des joueurs (négations « pas toujours » exclues : déjà prudentes)
  const tx = await p.evaluate(() => { const L = [...document.querySelectorAll('.veh-location p, .vf-sig-d, .veh-location small')].map((x) => x.textContent); return { g: L.filter((t) => /coup s[ûu]r|toujours|garanti/i.test(t.replace(/\b(?:pas|non)\s+(?:toujours|garanti\w*)/gi, ''))), vue: L.some((t) => /a été vue garée ici/.test(t)) }; });
  ok(tx.vue && tx.g.every((t) => /Selon les joueurs, non vérifié/.test(t)), `fiche véhicule : aucune apparition garantie sans confirmation (texte prudent présent : ${tx.vue}, garanties non marquées : ${tx.g.filter((t) => !/Selon les joueurs/.test(t)).length})`);

  // ---------- 9. carte : arme au sol avec la photo du modèle → « Modèle de référence » ----------
  await p.goto(base + 'carte/'); await att(2500);
  const mr = await p.evaluate(() => { const C = window.__CARTE; const L = C.atlas.feats().filter((f) => f.cat === 'armes' && f.img && f.imgNote); return { n: L.length, notes: [...new Set(L.map((f) => f.imgNote))] }; });
  ok(mr.n > 0 && mr.notes.every((x) => /Modèle de référence|Variante exacte|livrée/.test(x)) && !mr.notes.includes('Modèle standard'), `carte : ${mr.n} armes avec photo du modèle, mention ${JSON.stringify(mr.notes)}`);

  // ---------- 10. lien fiche → carte d'un véhicule à plusieurs lieux : choix du lieu dans la fiche ----------
  const vid = await p.evaluate(() => { const m = new Map(); window.__CARTE.atlas.feats().forEach((f) => { if (f.vs) m.set(f.vs, (m.get(f.vs) || []).concat(f.id)); }); const e = [...m.values()].find((l) => l.length >= 3); return e && e[0]; });
  await p.goto(base + 'carte/?focus=' + vid); await att(3000);
  const s0 = await p.evaluate(() => { const n = document.querySelector('.acs:not([hidden]) .acs-sbn'); return n && n.textContent.trim(); });
  ok(/^Emplacement 1 \/ \d+/.test(s0 || ''), `carte ouverte depuis une fiche (${vid}) : « ${s0} »`);
  if (s0) {
    await p.locator('.acs [data-acs-sens="n"]').click(); await att(900);
    const s1 = await p.evaluate(() => ({ t: (document.querySelector('.acs .acs-sbn') || {}).textContent, foc: document.activeElement && document.activeElement.dataset.acsSens, prec: (document.querySelector('.acs [data-acs-sens="p"]') || { dataset: {} }).dataset.acsVs }));
    ok(/^Emplacement 2 \//.test((s1.t || '').trim()) && s1.foc === 'n' && s1.prec === vid, `lieu suivant : « ${(s1.t || '').trim()} », focus conservé sur « suivant », précédent = ${s1.prec}`);
    const cib = await p.evaluate(() => [...document.querySelectorAll('.acs .acs-sbb')].map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    ok(cib.length === 2 && Math.min(...cib) >= 44, `boutons précédent/suivant ≥ 44 px (${cib.join(', ')})`);
  }

  ok(!err.length, `aucune erreur JS ${err.slice(0, 2).join(' | ')}`);
  console.log(`\n${res.filter(Boolean).length}/${res.length} contrôles réussis`);
  await c.close(); await b.close(); srv.close(); process.exit(res.every(Boolean) ? 0 : 1);
});
