// Suivi SEO en production (lecture seule) : node scripts/suivi-seo.mjs [--json sortie.json]
// Contrôle le site en ligne par rapport à la référence rapports/seo-suivi/reference-2026-12-07.json :
// plan du site, codes HTTP, noindex, X-Robots-Tag, canoniques, redirections, titres et descriptions,
// absence de publicité (AdSense désactivé), suivi des 29 véhicules et des 248 pages « découvertes ».
// Ne modifie rien. Code de sortie 1 s'il y a une anomalie importante.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://gta6facile.fr/';
const REF = JSON.parse(fs.readFileSync(path.join(ROOT, 'rapports/seo-suivi/reference-2026-12-07.json'), 'utf8'));
const EXCL = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/seo-exclusions.json'), 'utf8')).pages);
const NOINDEX = ['admin/', 'compte/', 'favoris/', 'recherche/', ...EXCL];
const sortie = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;

const anomalies = [], alertes = [];
const g = (t, re) => { const m = t.match(re); return m ? m[1] : null; };

async function lire(p) {
  for (let essai = 0; essai < 3; essai++) {
    try {
      const r = await fetch(SITE + p, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
      const t = r.status === 200 ? await r.text() : '';
      return {
        p, st: r.status, loc: r.headers.get('location'), xr: r.headers.get('x-robots-tag'),
        rob: g(t, /<meta name="robots" content="([^"]*)/), can: g(t, /<link rel="canonical" href="([^"]*)/),
        refresh: /http-equiv="refresh"/.test(t), title: g(t, /<title>([^<]*)/),
        desc: g(t, /<meta name="description" content="([^"]*)/), h1: (t.match(/<h1[\s>]/g) || []).length,
        pub: /adsbygoogle|pagead2\.googlesyndication/.test(t),
      };
    } catch (e) { if (essai === 2) return { p, err: String(e) }; }
  }
}
async function tout(liste) {
  const res = []; let i = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (i < liste.length) res.push(await lire(liste[i++])); }));
  return new Map(res.map((x) => [x.p, x]));
}

const xml = await (await fetch(SITE + 'sitemap.xml?suivi=' + Date.now())).text();
const plan = [...xml.matchAll(/<url><loc>https:\/\/gta6facile\.fr\/([^<]*)<\/loc>/g)].map((m) => m[1]);
const enPlan = new Set(plan);
const autres = [...new Set([...NOINDEX, ...REF.redirections, ...REF.gsc.vehicules_ex_noindex, ...REF.gsc.decouvertes_non_indexees, ...REF.gsc.explorees_non_indexees])].filter((p) => !enPlan.has(p));
const R = await tout([...plan, ...autres]);

// 1. Plan du site : 200, indexable, canonique = URL
for (const p of plan) {
  const x = R.get(p);
  if (x.err || x.st !== 200) anomalies.push(`plan du site : ${p} répond ${x.err || x.st}`);
  else {
    if (x.xr && /noindex/i.test(x.xr)) anomalies.push(`plan du site : ${p} a un X-Robots-Tag ${x.xr}`);
    if (x.rob && /noindex/.test(x.rob)) anomalies.push(`plan du site : ${p} est en noindex`);
    if (x.can !== SITE + p) anomalies.push(`canonique : ${p} pointe vers ${x.can}`);
    if (x.refresh) anomalies.push(`plan du site : ${p} est une redirection`);
    if (!x.title) anomalies.push(`titre manquant : ${p}`);
    if (!x.desc) alertes.push(`description manquante : ${p}`);
    if (x.h1 !== 1) alertes.push(`${x.h1} balise(s) H1 : ${p}`);
    if (x.pub) anomalies.push(`publicité présente alors qu'AdSense est désactivé : ${p}`);
  }
}
// 2. Titres et descriptions en double
const dbl = (k) => { const m = new Map(); for (const p of plan) { const v = R.get(p)?.[k]; if (v) m.set(v, [...(m.get(v) || []), p]); } return [...m.values()].filter((l) => l.length > 1); };
for (const l of dbl('title')) alertes.push(`titre en double : ${l.join(', ')}`);
for (const l of dbl('desc')) alertes.push(`description en double : ${l.join(', ')}`);
// 3. Noindex attendus (et seulement eux hors plan)
for (const p of NOINDEX) {
  const x = R.get(p);
  if (enPlan.has(p)) anomalies.push(`page exclue présente dans le plan du site : ${p}`);
  if (!x || x.st !== 200 || !(x.rob || '').includes('noindex')) anomalies.push(`noindex attendu absent : ${p} (${x?.st}, ${x?.rob})`);
}
// 4. Redirections
for (const p of REF.redirections) {
  const x = R.get(p);
  if (!x || x.st !== 200 || !x.refresh || !x.can || x.can === SITE + p) anomalies.push(`redirection incorrecte : ${p} (${x?.st}, canonique ${x?.can})`);
}
// 5. Pages suivies depuis Search Console
const suivi = (nom, tous) => {
  const liste = tous.filter((p) => !EXCL.includes(p));
  const ok = liste.filter((p) => enPlan.has(p) && R.get(p)?.st === 200 && !(R.get(p)?.rob || '').includes('noindex'));
  const ko = liste.filter((p) => !ok.includes(p));
  for (const p of ko) anomalies.push(`${nom} : ${p} n'est plus indexable ou plus dans le plan du site (${R.get(p)?.st}, ${R.get(p)?.rob || ''})`);
  return { total: tous.length, suivies: liste.length, exclues_volontairement: tous.length - liste.length, indexables: ok.length };
};
const etat = {
  date: new Date().toISOString().slice(0, 10),
  plan: plan.length, reference_plan: REF.production.urls_sitemap,
  vehicules_ex_noindex: suivi('véhicule ex-noindex', REF.gsc.vehicules_ex_noindex),
  decouvertes_non_indexees: suivi('page découverte', REF.gsc.decouvertes_non_indexees),
  explorees_non_indexees: suivi('page explorée', REF.gsc.explorees_non_indexees),
  exclusions: EXCL.length, noindex_attendus: NOINDEX.length,
  anomalies, alertes,
};
const nouvelles = plan.filter((p) => !REF.performances.pages[p] && !REF.gsc.decouvertes_non_indexees.includes(p) && !REF.gsc.explorees_non_indexees.includes(p) && !REF.gsc.vehicules_ex_noindex.includes(p));
etat.pages_sans_historique = nouvelles.length;

console.log(`Plan du site : ${etat.plan} URL (référence ${etat.reference_plan})`);
console.log(`Véhicules ex-noindex : ${etat.vehicules_ex_noindex.indexables}/${etat.vehicules_ex_noindex.total} indexables`);
console.log(`Pages découvertes non indexées (07/12) : ${etat.decouvertes_non_indexees.indexables}/${etat.decouvertes_non_indexees.suivies} indexables côté site (+ ${etat.decouvertes_non_indexees.exclues_volontairement} exclues volontairement)`);
console.log(`Pages explorées non indexées (07/12) : ${etat.explorees_non_indexees.indexables}/${etat.explorees_non_indexees.total}`);
console.log(`Noindex attendus : ${NOINDEX.length} (dont ${EXCL.length} exclusions)`);
console.log(`Anomalies importantes : ${anomalies.length}`); anomalies.slice(0, 40).forEach((a) => console.log('  ✗ ' + a));
console.log(`Alertes : ${alertes.length}`); alertes.slice(0, 20).forEach((a) => console.log('  ! ' + a));
if (sortie) fs.writeFileSync(sortie, JSON.stringify(etat, null, 1));
process.exit(anomalies.length ? 1 : 0);
