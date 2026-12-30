// Test automatique des dates lastmod (npm test) : empêche le retour des dates figées ou artificielles du plan du site.
import assert from 'node:assert/strict';
import { empreinte, calculerDates, controlerSitemap } from './lastmod.mjs';

const page = (corps, extra = '') => `<html><head><title>T</title></head><body><header>menu</header><main><h1>Titre</h1>${corps}${extra}</main><footer>pied</footer></body></html>`;
const A = page('<p>Texte de la fiche.</p>');
let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// 1. empreinte : seul le texte visible du contenu principal compte
ok(empreinte(A) === empreinte(page('<p class="nouvelle-classe">Texte <b>de</b>   la fiche.</p>')), 'balisage seul : contenu inchangé');
ok(empreinte(A) === empreinte(A.replace('menu', 'autre menu').replace('pied', 'autre pied')), 'en-tête et pied de page ignorés');
const R1 = page('<p>Texte de la fiche.</p>', '<section class="related"><h2>Voir aussi</h2><a href="/x/">X</a></section>');
ok(empreinte(A) !== empreinte(R1), 'bloc de liens éditoriaux ajouté : contenu changé');
ok(empreinte(R1) !== empreinte(R1.replace('href="/x/"', 'href="/y/"')), 'cible d’un lien éditorial modifiée : contenu changé');
ok(empreinte(R1) === empreinte(R1.replace('<a href="/x/">', '<a class="carte" href="/x/">')), 'classe d’un lien seule : contenu inchangé');
ok(empreinte(A) === empreinte(page('<nav class="fil"><a href="/">Accueil</a></nav><p>Texte de la fiche.</p>')), 'fil d’Ariane ignoré');
ok(empreinte(A) !== empreinte(page('<nav class="related"><a href="/z/">Z</a></nav><p>Texte de la fiche.</p>')), 'nav « related » éditoriale prise en compte');
const LD = (o) => A.replace('</head>', `<script type="application/ld+json">${JSON.stringify(o)}</script></head>`);
ok(empreinte(A) !== empreinte(LD({ '@type': 'WebPage', name: 'X' })), 'données structurées ajoutées : contenu changé');
ok(empreinte(LD({ '@type': 'HowTo', dateModified: '2026-12-01' })) !== empreinte(LD({ '@type': 'HowTo', dateModified: '2026-12-20' })), 'données structurées modifiées : contenu changé');
ok(empreinte(LD({ '@type': 'WebPage', name: 'X' })) === empreinte(LD({ '@type': 'WebPage', name: 'X' }).replace('{"@type"', '{ "@type"')), 'mise en forme du JSON-LD ignorée');
ok(empreinte(A) === empreinte(page('<p>Texte de la fiche.</p><svg><path d="M0"/></svg>')), 'icône ignorée');
ok(empreinte(A) !== empreinte(page('<p>Texte corrigé de la fiche.</p>')), 'texte modifié : contenu changé');
ok(empreinte(A) !== empreinte(page('<p>Texte de la fiche.</p><img src="a.webp" alt="Photo du véhicule">')), 'nouvelle image décrite : contenu changé');
ok(empreinte(page('<p>L&#39;arme &amp; co</p>')) === empreinte(page("<p>L'arme & co</p>")), 'entités HTML décodées');

// 2. calcul des dates
const J = '2027-01-10';
const base = { 'a/': { h: empreinte(A), d: '2026-12-01' }, 'b/': { h: 'ancienne', d: '2026-12-02' }, 'c/': { h: empreinte(A), d: null }, 'f/': { h: empreinte(A), d: '2030-01-01' } };
const publie = { 'a/': { h: empreinte(A), d: '2026-12-20' }, 'b/': { h: 'ancienne2', d: '2026-12-20' }, 'e/': { h: empreinte(A), d: '2026-12-21' } };
const { etat, stats } = calculerDates(['a/', 'b/', 'c/', 'd/', 'e/', 'f/'].map((p) => ({ p, h: empreinte(A) })), [publie, base], J);
ok(etat['a/'].d === '2026-12-01', 'page inchangée : la plus ancienne date connue pour ce contenu est conservée');
ok(etat['b/'].d === J, 'page modifiée : date du jour de publication');
ok(etat['c/'].d === null, 'date inconnue : jamais inventée');
ok(etat['d/'].d === J && stats.nouvelles.includes('d/'), 'page nouvelle : date du jour');
ok(etat['e/'].d === '2026-12-21', "état publié (contenu de l'administration) pris en compte");
ok(etat['f/'].d === null, 'date future ignorée');
ok(Object.values(etat).filter((e) => e.d === J).length === 2, 'seules les pages nouvelles ou modifiées prennent la date du jour');

// 3. contrôle du plan du site : l'anomalie du 30/12/2026 (dates figées) doit être détectée
const B = 'https://exemple.fr/', B2 = page('<p>Nouveau texte.</p>');
const html = { 'a/': A, 'b/': B2 };
const sm = (da, db) => `<urlset><url><loc>${B}a/</loc>${da ? `<lastmod>${da}</lastmod>` : ''}</url>\n<url><loc>${B}b/</loc>${db ? `<lastmod>${db}</lastmod>` : ''}</url></urlset>`;
const st = (da, db) => ({ 'a/': { h: empreinte(A), d: da }, 'b/': { h: empreinte(B2), d: db } });
const ctl = (sitemap, e) => controlerSitemap({ sitemap, base: B, etat: e, etats: [null, base], aujourdhui: J, pagesHtml: (p) => html[p] });
ok(ctl(sm('2026-12-01', J), st('2026-12-01', J)).length === 0, 'plan du site correct accepté');
ok(ctl(sm('2026-12-01', '2026-12-04'), st('2026-12-01', '2026-12-04')).some((e) => /contenu nouveau ou modifié/.test(e)), 'date figée sur une page modifiée : détectée');
ok(ctl(sm(J, J), st(J, J)).some((e) => /contenu inchangé/.test(e)), 'date du jour artificielle sur une page inchangée : détectée');
ok(ctl(sm('2026-12-01', '2027-02-01'), st('2026-12-01', '2027-02-01')).some((e) => /invalide/.test(e)), 'date future : détectée');
ok(ctl(sm('2026-12-01', J), st('2026-12-01', '2026-12-31')).some((e) => /dans l'état/.test(e)), 'plan du site et état discordants : détecté');
ok(ctl(sm('2026-12-01', J), { 'a/': { h: 'x', d: '2026-12-01' }, 'b/': st(0, J)['b/'] }).some((e) => /empreinte/.test(e)), 'état non conforme à la page écrite : détecté');

console.log(`test lastmod : ${n} vérifications réussies`);

// 4. site construit (docs/), s'il existe : mêmes contrôles sur le vrai plan du site
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aujourdhuiParis } from './lastmod.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const OUT = path.join(ROOT, 'docs');
if (fs.existsSync(path.join(OUT, 'sitemap.xml'))) {
  const lire = (f) => { try { return f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; } catch { return null; } };
  const site = lire(path.join(ROOT, 'data', 'site.json')); const etatSite = lire(path.join(OUT, 'lastmod-etat.json'));
  assert.ok(etatSite, 'docs/lastmod-etat.json absent');
  const E = controlerSitemap({ sitemap: fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8'), base: site.url.replace(/\/$/, '') + '/', etat: etatSite,
    etats: [lire(process.env.LASTMOD_ETAT), lire(path.join(ROOT, 'data', 'lastmod.json'))], aujourdhui: process.env.LASTMOD_AUJOURDHUI || aujourdhuiParis(),
    pagesHtml: (p) => { const f = path.join(OUT, p, 'index.html'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; } });
  assert.deepEqual(E.slice(0, 10), [], `plan du site : ${E.length} erreur(s) de lastmod`);
  const D = [...fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<lastmod>([^<]+)/g)].map((m) => m[1]);
  console.log(`plan du site : ${D.length} dates contrôlées, ${new Set(D).size} dates distinctes`);
}
