// Contrôle du contenu de l'appli (app/www) : chaque lien et chaque fichier local doit exister,
// comme le servira Capacitor (un chemin sans extension renverrait l'accueil : c'est une erreur).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(ROOT, 'app', 'www');
const err = [], warn = [];
let pages = 0, refs = 0;
const fichiers = [];
(function lister(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? lister(p) : fichiers.push(p); } })(WWW);
for (const f of fichiers.filter((x) => x.endsWith('.html'))) {
  pages++;
  const t = fs.readFileSync(f, 'utf8'), rel = path.relative(WWW, f);
  if (!t.includes('assets/natif.js')) err.push(`${rel} : natif.js absent`);
  if (/adsbygoogle|pagead2\./.test(t)) err.push(`${rel} : AdSense présent`);
  if (/<nav class="tabbar"/.test(t) && !t.includes('tabbar--appli')) err.push(`${rel} : barre du bas du site non remplacée`);
  if (/rel="manifest"/.test(t)) err.push(`${rel} : manifeste présent (service worker)`);
  for (const m of t.matchAll(/\s(?:href|src|data-plein|poster)="([^"]+)"|\ssrcset="([^"]+)"/g)) {
    const vals = m[1] ? [m[1]] : m[2].split(',').map((s) => s.trim().split(/\s+/)[0]);
    for (const v0 of vals) {
      const v = v0.replace(/&amp;/g, '&');
      if (!v || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\$\{)/i.test(v)) continue;
      refs++;
      const p = decodeURIComponent(v.split(/[?#]/)[0]);
      if (p === '') continue;
      const cible = p.startsWith('/') ? path.join(WWW, p) : path.resolve(path.dirname(f), p);
      if (!cible.startsWith(WWW)) { err.push(`${rel} : sort de l'appli → ${v}`); continue; }
      if (!fs.existsSync(cible)) err.push(`${rel} : introuvable → ${v}`);
      else if (fs.statSync(cible).isDirectory()) err.push(`${rel} : dossier sans index.html → ${v}`);
    }
  }
}
for (const f of fichiers.filter((x) => x.endsWith('.css'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
  const v = m[1]; if (/^(data:|https?:|#|%23|var\()/.test(v)) continue; refs++;
  if (!fs.existsSync(path.resolve(path.dirname(f), v.split(/[?#]/)[0]))) warn.push(`${path.relative(WWW, f)} : url() introuvable → ${v}`);
}
// manifeste de contenu embarqué : pages, données et images seulement, empreintes justes, aucune page refusée
try {
  const { formePaquet, sha256, EST_PAGE, EST_DONNEE, EST_IMAGE, FORMAT } = await import('./app-contenu.mjs');
  const man = JSON.parse(fs.readFileSync(path.join(WWW, 'assets', 'contenu-manifeste.json'), 'utf8'));
  if (man.format !== FORMAT || !Number.isInteger(man.version) || !man.code) err.push('contenu-manifeste.json : format, version ou code invalide');
  // images réduites à 1280 px : le fichier embarqué suit images-reduites.json, l'empreinte du manifeste suit le site
  const red = JSON.parse(fs.readFileSync(path.join(WWW, 'assets', 'images-reduites.json'), 'utf8'));
  const DOCS = path.join(path.dirname(WWW), '..', 'docs');
  for (const [rel, r] of Object.entries(red)) {
    if (!EST_IMAGE.test(rel) || !man.fichiers[rel]) { err.push(`images-reduites.json : ${rel} hors manifeste`); continue; }
    const b = fs.readFileSync(path.join(WWW, rel));
    if (sha256(b) !== r.sha256 || b.length !== r.taille) err.push(`images-reduites.json : empreinte fausse ${rel}`);
    if (fs.existsSync(path.join(DOCS, rel)) && sha256(fs.readFileSync(path.join(DOCS, rel))) !== man.fichiers[rel].sha256) err.push(`contenu-manifeste.json : ${rel} différente du site`);
  }
  for (const [rel, f] of Object.entries(man.fichiers || {})) {
    if (red[rel]) continue;
    if (!(EST_PAGE.test(rel) || EST_DONNEE.test(rel) || EST_IMAGE.test(rel))) { err.push(`contenu-manifeste.json : fichier non autorisé ${rel}`); continue; }
    const b = fs.readFileSync(path.join(WWW, rel));
    if (sha256(EST_PAGE.test(rel) ? Buffer.from(formePaquet(b.toString('utf8'), rel)) : b) !== f.sha256) err.push(`contenu-manifeste.json : empreinte fausse ${rel}`);
  }
  if (Object.keys(man.fichiers || {}).some((r) => /\.(js|css|svg)$/.test(r))) err.push('contenu-manifeste.json : du code est suivi');
} catch (e) { err.push('contenu-manifeste.json absent ou illisible : ' + e.message); }
// monétisation : publicités et Premium restent en mode test tant que les droits commerciaux ne sont pas validés
{
  const com = fs.readFileSync(path.join(ROOT, 'app', 'commerce.js'), 'utf8');
  const modes = [...com.matchAll(/mode: '([a-z]+)'/g)].map((m) => m[1]);
  if (modes.length !== 2 || modes.some((m) => !['off', 'test', 'prod'].includes(m))) err.push('commerce.js : modes de publicité et d\'achat illisibles');
  if (modes.includes('prod') && process.env.MONETISATION_VALIDEE !== 'oui') err.push('commerce.js : mode « prod » interdit sans validation des droits (MONETISATION_VALIDEE=oui)');
  const ids = [...com.matchAll(/ca-app-pub-\d+[~/]\d+/g)].map((m) => m[0]);
  const natifs = ['android/app/src/main/res/values/strings.xml', 'ios/App/App/Info.plist'].map((f) => fs.readFileSync(path.join(ROOT, 'app', f), 'utf8'));
  natifs.forEach((t) => ids.push(...[...t.matchAll(/ca-app-pub-\d+[~/]\d+/g)].map((m) => m[0])));
  if (!modes.includes('prod') && ids.some((i) => !i.includes('3940256099942544'))) err.push('identifiant AdMob réel présent alors que la publicité est en mode test');
  if (!fs.existsSync(path.join(WWW, 'assets', 'natif-admob.js'))) err.push('assets/natif-admob.js absent');
}
// mode « illustrations originales » : aucune image d'origine Rockstar ne doit rester dans l'appli
try {
  const man = JSON.parse(fs.readFileSync(path.join(WWW, 'assets', 'contenu-manifeste.json'), 'utf8'));
  if (man.images === 'originales') {
    const motif = new RegExp(man.exclus); let reste = 0, vus = 0;
    for (const f of fichiers) {
      const rel = path.relative(WWW, f).split(path.sep).join('/');
      if (!motif.test(rel)) continue; vus++;
      const site = path.join(ROOT, 'docs', rel);
      if (fs.existsSync(site) && fs.readFileSync(site).equals(fs.readFileSync(f))) reste++;
    }
    if (reste) err.push(`${reste} image(s) d'origine Rockstar encore présentes en mode « originales »`);
    else console.log(`mode illustrations originales : ${vus} images remplacées, aucune image d'origine`);
  }
} catch (e) { /* manifeste absent : signalé plus haut */ }
const mo = fichiers.reduce((s, f) => s + fs.statSync(f).size, 0) / 1048576;
const uniq = (a) => [...new Set(a)];
console.log(`${pages} pages, ${refs} références locales, ${mo.toFixed(1)} Mo`);
uniq(warn).slice(0, 20).forEach((w) => console.log('⚠', w));
uniq(err).slice(0, 40).forEach((e) => console.log('✗', e));
console.log(`${uniq(err).length} erreur(s), ${uniq(warn).length} alerte(s)`);
if (mo > 140) { console.log('✗ appli trop lourde (limite Google Play 150 Mo)'); process.exit(1); }
process.exit(err.length ? 1 : 0);
