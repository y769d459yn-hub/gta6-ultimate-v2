// Mises à jour à distance de l'appli : CONTENU SEULEMENT (pages, données, images), jamais de code.
// - Le paquet est publié avec le site dans docs/appli/contenu/ (manifeste.json + pages/…).
//   Les données et les images ne sont pas copiées : l'appli les prend à leur adresse normale sur le site.
// - Chaque page est mise « hors dossier » (chemins absolus depuis la racine) pour pouvoir être servie
//   depuis la mémoire du téléphone, et marquée noindex (le dossier /appli/ est aussi exclu dans robots.txt).
// - L'appli refuse toute page qui apporterait du code nouveau (app/verif-page.js) et, si le code du site
//   a changé depuis la version installée, ne prend que les données et les images.
// Usage (publication du site) : node scripts/app-bundle.mjs && node scripts/app-contenu.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// même fichier de contrôle que dans l'appli (chargé tel quel, comme dans le téléphone)
const bac = { URL, globalThis: null }; bac.globalThis = bac;
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'app', 'verif-page.js'), 'utf8'), bac);
const { morceaux, verifierPage } = bac.natifVerif;

export const FORMAT = 2;
export const APP_MIN = 2;
export const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
export const versionMaintenant = () => Number(new Date().toISOString().replace(/\D/g, '').slice(0, 14));
// types de fichiers acceptés dans une mise à jour (aucun .js, .css, .svg ni police)
export const EST_PAGE = /^(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/;
export const EST_DONNEE = /^data\/[a-z0-9-]+\.json$/;
export const EST_IMAGE = /^(?!assets\/)(?:[a-z0-9-]+\/)+[a-z0-9._-]+\.(?:webp|png|jpe?g|avif)$/;
const ATTRS = /(\s(?:href|src|srcset|data-plein|poster)=")([^"]*)(")/g;

// page de l'appli → forme « paquet » : tous les chemins relatifs deviennent absolus depuis la racine
export function formePaquet(html, rel) {
  const page = '/' + rel;
  const abs = (v) => {
    if (!v || /^(?:[a-z][a-z0-9+.-]*:|\/|#|\?|\$\{)/i.test(v)) return v;
    const u = new URL(v, 'https://appli.invalid' + page); return u.pathname + u.search + u.hash;
  };
  const morceauxHtml = html.split(/(<script\b[\s\S]*?<\/script\s*>)/i);
  return morceauxHtml.map((m, i) => {
    if (i % 2) return m.replace(/(<script\b[^>]*\bsrc=")([^"]*)(")/i, (a, b, v, c) => b + abs(v) + c); // corps des scripts intact
    return m
      .replace(ATTRS, (a, b, v, c) => b + (/srcset/.test(b) ? v.split(',').map((s) => { const [u, ...d] = s.trim().split(/\s+/); return [abs(u), ...d].join(' '); }).join(', ') : abs(v)) + c)
      .replace(/url\((['"]?)(\.{1,2}\/[^)'"]*)\1\)/g, (a, q, v) => `url(${q}${abs(v)}${q})`)
      .replace(/\sdata-root="[^"]*"/, ' data-root="/"')
      .replace(/<meta name="robots"[^>]*>/, '')
      .replace('</title>', '</title><meta name="robots" content="noindex,nofollow">');
  }).join('');
}

function lister(dir) {
  const out = [];
  (function l(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? l(p) : out.push(path.relative(dir, p).split(path.sep).join('/')); } })(dir);
  return out.sort();
}

// règles de l'appli : ce qui est « du code » dans les pages livrées (sert à refuser tout code nouveau)
export function regles(www) {
  const S = new Set(), Src = new Set(), Css = new Set(), On = new Set();
  for (const rel of lister(www).filter((r) => r.endsWith('.html'))) {
    const m = morceaux(formePaquet(fs.readFileSync(path.join(www, rel), 'utf8'), rel), '/' + rel);
    m.scripts.forEach((s) => S.add(sha256(s))); m.srcs.forEach((s) => Src.add(s)); m.css.forEach((s) => Css.add(s)); m.ons.forEach((s) => On.add(s));
  }
  const r = { scripts: [...S].sort(), srcs: [...Src].sort(), css: [...Css].sort(), ons: [...On].sort() };
  // empreinte du code : scripts et styles livrés + scripts intégrés aux pages ; si elle diffère, les pages ne sont pas mises à jour
  const code = lister(path.join(www, 'assets')).filter((f) => /\.(js|css)$/.test(f) && f !== 'natif.js')
    .map((f) => f + ':' + sha256(fs.readFileSync(path.join(www, 'assets', f))));
  r.code = sha256(JSON.stringify([code, r]));
  return r;
}

// manifeste : empreinte et taille de chaque fichier de contenu ; src = adresse sur le site (relative à la racine)
// origine (facultatif) : dossier du site ; l'empreinte d'une image est alors celle du fichier publié sur le site,
// même si l'appli en embarque une version réduite : une image inchangée n'est jamais retéléchargée
export function manifeste(www, version, origine) {
  const reg = regles(www), fichiers = {};
  for (const rel of lister(www)) {
    if (rel === 'index.html') continue; // coquille de l'interface mobile : livrée seulement avec l'appli, jamais remplacée à distance
    let b, src = rel;
    if (EST_PAGE.test(rel)) { b = Buffer.from(formePaquet(fs.readFileSync(path.join(www, rel), 'utf8'), rel)); src = 'appli/contenu/pages/' + rel; }
    else if (EST_DONNEE.test(rel)) { b = fs.readFileSync(path.join(www, rel)); JSON.parse(b.toString('utf8')); }
    else if (EST_IMAGE.test(rel)) b = fs.readFileSync(origine && fs.existsSync(path.join(origine, rel)) ? path.join(origine, rel) : path.join(www, rel));
    else continue;
    fichiers[rel] = src === rel ? { sha256: sha256(b), taille: b.length } : { sha256: sha256(b), taille: b.length, src };
  }
  return { manifeste: { format: FORMAT, version, appMin: APP_MIN, code: reg.code, fichiers }, regles: reg };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const WWW = path.join(ROOT, 'app', 'www'), DOCS = path.join(ROOT, 'docs');
  const FINAL = path.join(DOCS, 'appli', 'contenu'), TMP = path.join(ROOT, 'app', 'contenu-distant');
  if (!fs.existsSync(path.join(WWW, 'index.html'))) { console.error('app/www absent : lance d\'abord node scripts/app-bundle.mjs'); process.exit(1); }
  // fiches de la nouvelle interface : produites par app-bundle à partir des données du site, publiées comme donnée (data/ui-donnees.json)
  if (fs.existsSync(path.join(WWW, 'data', 'ui-donnees.json'))) fs.copyFileSync(path.join(WWW, 'data', 'ui-donnees.json'), path.join(DOCS, 'data', 'ui-donnees.json'));
  const { manifeste: m, regles: reg } = manifeste(WWW, versionMaintenant(), DOCS);
  fs.rmSync(TMP, { recursive: true, force: true });
  let n = 0, taille = 0;
  const sha = async (t) => sha256(Buffer.from(t));
  for (const [rel, f] of Object.entries(m.fichiers)) {
    if (f.src) { // page : écrite dans le paquet, contrôlée comme le fera l'appli
      const html = formePaquet(fs.readFileSync(path.join(WWW, rel), 'utf8'), rel);
      const pb = await verifierPage(html, '/' + rel, reg, sha);
      if (pb.length) { console.error(`${rel} refusée : ${pb.join(' ; ')}`); process.exit(1); }
      const vers = path.join(TMP, 'pages', rel); fs.mkdirSync(path.dirname(vers), { recursive: true }); fs.writeFileSync(vers, html); n++; taille += f.taille;
    } else if (!fs.existsSync(path.join(DOCS, f.src || rel)) || sha256(fs.readFileSync(path.join(DOCS, f.src || rel))) !== f.sha256) {
      console.error(`${rel} : absent du site ou différent de l'appli`); process.exit(1);
    }
  }
  fs.writeFileSync(path.join(TMP, 'manifeste.json'), JSON.stringify(m));
  // remplacement en une fois : jamais de paquet à moitié écrit dans docs/
  fs.rmSync(FINAL, { recursive: true, force: true }); fs.mkdirSync(path.dirname(FINAL), { recursive: true });
  fs.renameSync(TMP, FINAL);
  console.log(`docs/appli/contenu : version ${m.version}, ${Object.keys(m.fichiers).length} fichiers suivis, ${n} pages (${(taille / 1048576).toFixed(1)} Mo), code ${m.code.slice(0, 12)}`);
}
