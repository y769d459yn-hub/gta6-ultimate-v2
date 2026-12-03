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
// manifeste de contenu embarqué : données seulement, empreintes justes
try {
  const man = JSON.parse(fs.readFileSync(path.join(WWW, 'assets', 'contenu-manifeste.json'), 'utf8'));
  const crypto = await import('node:crypto');
  if (man.format !== 1 || !Number.isInteger(man.version)) err.push('contenu-manifeste.json : format ou version invalide');
  for (const [rel, f] of Object.entries(man.fichiers || {})) {
    if (!/^data\/[a-z0-9-]+\.json$/.test(rel)) err.push(`contenu-manifeste.json : fichier non autorisé ${rel}`);
    else if (crypto.createHash('sha256').update(fs.readFileSync(path.join(WWW, rel))).digest('hex') !== f.sha256) err.push(`contenu-manifeste.json : empreinte fausse ${rel}`);
  }
} catch (e) { err.push('contenu-manifeste.json absent ou illisible'); }
const mo = fichiers.reduce((s, f) => s + fs.statSync(f).size, 0) / 1048576;
const uniq = (a) => [...new Set(a)];
console.log(`${pages} pages, ${refs} références locales, ${mo.toFixed(1)} Mo`);
uniq(warn).slice(0, 20).forEach((w) => console.log('⚠', w));
uniq(err).slice(0, 40).forEach((e) => console.log('✗', e));
console.log(`${uniq(err).length} erreur(s), ${uniq(warn).length} alerte(s)`);
if (mo > 140) { console.log('✗ appli trop lourde (limite Google Play 150 Mo)'); process.exit(1); }
process.exit(err.length ? 1 : 0);
