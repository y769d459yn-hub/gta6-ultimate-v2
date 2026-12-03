// Fabrique le contenu de l'application mobile (app/www) à partir du site déjà construit (docs/).
// Le site n'est jamais modifié : ce script lit docs/ et écrit seulement dans app/www/.
// Usage : node scripts/build.mjs (si besoin) puis node scripts/app-bundle.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'docs');
const OUT = path.join(ROOT, 'app', 'www');
const SITE = 'https://gta6facile.fr/';

// lourds ou inutiles dans l'appli : les images HD restent sur le site (chargées à la demande)
const DISTANTS = ['catalogue-hd', 'photos-hd'];
const EXCLUS = new Set([...DISTANTS, 'admin', 'sw.js', 'ads.txt', 'CNAME', '.nojekyll', 'robots.txt', 'sitemap.xml', 'llms.txt', 'manifest.webmanifest']);

if (!fs.existsSync(path.join(SRC, 'index.html'))) { console.error('docs/ est vide : lance d\'abord node scripts/build.mjs'); process.exit(1); }
fs.rmSync(OUT, { recursive: true, force: true });

const distants = new RegExp(`(?:\\.\\.?/)*(${[...DISTANTS, 'admin'].join('|')})/`, 'g');
// lien relatif vers un dossier (« ../missions/ », « carte/?cat=x », « ./ ») : le serveur local de Capacitor
// renvoie l'accueil pour tout chemin sans extension, il faut donc viser index.html explicitement
const versIndex = (v) => {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(v)) return v; // externe ou ancre
  const m = v.match(/^([^?#]*)([?#].*)?$/); const p = m[1], reste = m[2] || '';
  if (p === '' ) return v; // « ?q= » ou « #x » seuls : même page
  if (p.endsWith('/')) return `${p}index.html${reste}`;
  if (p === '.' || p === '..' || /(^|\/)\.\.?$/.test(p)) return `${p}/index.html${reste}`;
  return v;
};
// bloc ajouté dans l'accueil : si une navigation faite par un script tombe sur un dossier, on rejoint sa page
const FILET = `<script>(function(){var p=location.pathname;if(p!=='/'&&p!=='/index.html'&&!/\\.html$/.test(p))location.replace(p.replace(/\\/?$/,'/index.html')+location.search+location.hash)})()</script>`;

let n = { html: 0, autres: 0, octets: 0, liens: 0 };
function traiterHtml(t, rel) {
  const prof = rel.split('/').length - 1, R = prof ? '../'.repeat(prof) : './';
  t = t.replace(distants, `${SITE}$1/`);
  t = t.replace(/<link rel="manifest"[^>]*>\n?/g, ''); // sans manifeste, le service worker du site ne s'installe pas
  t = t.replace(/<script[^>]*(?:adsbygoogle|pagead2)[^>]*>(?:<\/script>)?\n?/g, ''); // pas d'AdSense dans l'appli
  t = t.replace(/\b(href)="([^"]*)"/g, (all, a, v) => { const w = versIndex(v); if (w !== v) n.liens++; return `${a}="${w}"`; });
  t = t.replace('</body>', `<script src="${R}assets/natif.js" defer></script>\n</body>`);
  if (rel === 'index.html') t = t.replace('<head>', `<head>${FILET}`);
  return t;
}
function copier(dir) {
  for (const e of fs.readdirSync(path.join(SRC, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (!dir && EXCLUS.has(e.name)) continue;
    const de = path.join(SRC, rel), vers = path.join(OUT, rel);
    if (e.isDirectory()) { fs.mkdirSync(vers, { recursive: true }); copier(rel); continue; }
    if (rel.endsWith('.html')) { fs.writeFileSync(vers, traiterHtml(fs.readFileSync(de, 'utf8'), rel)); n.html++; }
    else if (/\.(css|js)$/.test(rel)) { fs.writeFileSync(vers, fs.readFileSync(de, 'utf8').replace(distants, `${SITE}$1/`)); n.autres++; }
    else { fs.copyFileSync(de, vers); n.autres++; }
    n.octets += fs.statSync(vers).size;
  }
}
fs.mkdirSync(OUT, { recursive: true });
copier('');
fs.copyFileSync(path.join(ROOT, 'app', 'natif.js'), path.join(OUT, 'assets', 'natif.js'));
const pub = (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'assets', 'publication.json'), 'utf8')); } catch { return {}; } })();
fs.writeFileSync(path.join(OUT, 'assets', 'app-version.json'), JSON.stringify({ contenu: pub.sha || null, commit: pub.commit || null, genere: new Date().toISOString() }));
console.log(`app/www : ${n.html} pages, ${n.autres} fichiers, ${(n.octets / 1048576).toFixed(1)} Mo, ${n.liens} liens de dossier réécrits`);
