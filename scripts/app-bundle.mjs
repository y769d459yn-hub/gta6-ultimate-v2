// Fabrique le contenu de l'application mobile (app/www) à partir du site déjà construit (docs/).
// Le site n'est jamais modifié : ce script lit docs/ et écrit seulement dans app/www/.
// Usage : node scripts/build.mjs (si besoin) puis node scripts/app-bundle.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { manifeste, versionMaintenant } from './app-contenu.mjs';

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

// barre du bas de l'appli : Accueil, Carte, Guides, Favoris, Profil (la recherche reste dans l'en-tête)
const SVG = (d) => `<svg class="ic " viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ONGLETS = [
  ['', 'Accueil', '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>', (p) => p === 'index.html'],
  ['carte/', 'Carte', '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>', (p) => /^(carte|lieux)\//.test(p)],
  ['astuces/', 'Guides', '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h5"/>', (p) => /^(astuces|glitchs|dossiers|missions|codes|collection|vehicules|encyclopedie|actualites)\//.test(p)],
  ['favoris/', 'Favoris', '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', (p) => p.startsWith('favoris/')],
  ['compte/', 'Profil', '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', (p) => p.startsWith('compte/')],
];
const barre = (rel, R) => `<nav class="tabbar tabbar--appli" aria-label="Navigation principale">${ONGLETS.map(([u, t, d, actif]) =>
  `<a class="tab" href="${R}${u}"${actif(rel) ? ' aria-current="page"' : ''}>${SVG(d)}<span>${t}</span></a>`).join('')}</nav>`;

let n = { html: 0, autres: 0, octets: 0, liens: 0, barres: 0 };
function traiterHtml(t, rel) {
  const prof = rel.split('/').length - 1, R = prof ? '../'.repeat(prof) : './';
  t = t.replace(distants, `${SITE}$1/`);
  t = t.replace(/<link rel="manifest"[^>]*>\n?/g, ''); // sans manifeste, le service worker du site ne s'installe pas
  t = t.replace(/<script[^>]*(?:adsbygoogle|pagead2)[^>]*>(?:<\/script>)?\n?/g, ''); // pas d'AdSense dans l'appli
  t = t.replace(/<button class="foot-cmp"[^>]*>[^<]*<\/button>/g, ''); // ni le bouton de consentement AdSense (l'appli a son propre consentement AdMob)
  t = t.replace(/<meta name="google-adsense-account"[^>]*>\n?/g, '');
  t = t.replace(/(http-equiv="refresh" content="0; url=|location\.replace\(")([^"]*\/)"/g, '$1$2index.html"'); // redirections des fiches regroupées : vers le fichier, pas le dossier
  t = t.replace(/<meta http-equiv="refresh"[^>]*>/g, ''); // l'appli refuse les meta refresh (contrôle de sécurité) : la redirection passe par le script et le lien
  t = t.replace(/<nav class="tabbar"[\s\S]*?<\/nav>/, () => { n.barres++; return barre(rel, R); });
  t = t.replace(/\b(href)="([^"]*)"/g, (all, a, v) => { const w = versIndex(v); if (w !== v) n.liens++; return `${a}="${w}"`; });
  // natif.js en tête, avant les scripts du site : il doit précéder leurs fetch() et le chargement de Supabase
  t = t.replace('<head>', `<head>${rel === 'index.html' ? FILET : ''}<script src="${R}assets/natif.js"></script>`);
  return t;
}
function copier(dir) {
  for (const e of fs.readdirSync(path.join(SRC, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (!dir && EXCLUS.has(e.name)) continue;
    if (rel === 'assets/admin-donnees.json' || rel === 'assets/admin.js') continue; // outil d'administration : registre interne (glitchs retirés, brouillons), jamais dans l'appli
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
// contrôle des pages reçues + couche appli, dans un seul fichier chargé en tête de page
fs.writeFileSync(path.join(OUT, 'assets', 'natif.js'), fs.readFileSync(path.join(ROOT, 'app', 'verif-page.js'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'app', 'natif.js'), 'utf8'));
const pub = (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'assets', 'publication.json'), 'utf8')); } catch { return {}; } })();
fs.writeFileSync(path.join(OUT, 'assets', 'app-version.json'), JSON.stringify({ contenu: pub.sha || null, commit: pub.commit || null, genere: new Date().toISOString() }));
// collections existantes (pour le détail 100 % du Profil) : slug → titre court de la page
const COLLECTIONS = {};
for (const d of fs.readdirSync(path.join(OUT, 'collection'), { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const h = (fs.readFileSync(path.join(OUT, 'collection', d.name, 'index.html'), 'utf8').match(/<h1[^>]*>([^<]*)/) || [])[1] || d.name;
  COLLECTIONS[d.name] = h.replace(/\s*GTA 6.*$/, '').trim();
}
fs.writeFileSync(path.join(OUT, 'assets', 'appli-collections.json'), JSON.stringify(COLLECTIONS));
// images embarquées réduites à 1280 px (option --images-1280) : la HD reste sur le site, docs/ n'est jamais modifié
const REDUITES = {};
if (process.argv.includes('--images-1280')) {
  const avant = n.octets;
  Object.assign(REDUITES, JSON.parse(execFileSync('python3', [path.join(ROOT, 'app', 'reduire-images.py'), OUT, '1280', 'catalogue', 'photos'], { maxBuffer: 64e6 }).toString()));
  const gain = Object.keys(REDUITES).reduce((s, rel) => s + fs.statSync(path.join(SRC, rel)).size - REDUITES[rel].taille, 0);
  n.octets = avant - gain;
  console.log(`images réduites à 1280 px : ${Object.keys(REDUITES).length}, ${(gain / 1048576).toFixed(1)} Mo gagnés`);
}
fs.writeFileSync(path.join(OUT, 'assets', 'images-reduites.json'), JSON.stringify(REDUITES));
// contenu de référence embarqué : point de départ des mises à jour de données et du retour arrière
{
  // empreintes des images = celles du site : la mise à jour différentielle ne retélécharge pas les images réduites
  const { manifeste: m, regles: r } = manifeste(OUT, versionMaintenant(), SRC);
  for (const f of Object.values(m.fichiers)) delete f.src;
  fs.writeFileSync(path.join(OUT, 'assets', 'contenu-manifeste.json'), JSON.stringify(m));
  fs.writeFileSync(path.join(OUT, 'assets', 'contenu-regles.json'), JSON.stringify(r));
}
console.log(`app/www : ${n.html} pages, ${n.autres} fichiers, ${(n.octets / 1048576).toFixed(1)} Mo, ${n.liens} liens de dossier réécrits, ${n.barres} barres du bas`);
