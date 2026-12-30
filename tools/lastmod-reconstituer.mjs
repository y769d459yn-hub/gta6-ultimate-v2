// Reconstitue data/lastmod.json (date de la dernière modification significative de chaque page) depuis l'historique Git.
//
// 1) Rejouer : pour chaque jour de l'historique de main (dernier commit du jour, premier parent), construire le site
//    dans un worktree temporaire et garder le contenu significatif (scripts/lastmod.mjs) de chaque page indexable (instantané compressé).
//      node tools/lastmod-reconstituer.mjs rejouer <dossier-instantanes>
// 2) Dater : comparer les empreintes (scripts/lastmod.mjs) d'un jour à l'autre ; la date d'une page est le dernier jour
//    où son texte significatif a changé (ou celui de sa première apparition).
//      node tools/lastmod-reconstituer.mjs dater <dossier-instantanes> <etat-avec-admin.json> <etat-sans-admin.json> [<contenu-admin.json>]
//    Les deux états sont les docs/lastmod-etat.json d'une construction de main avec puis sans le contenu de
//    l'administration (data-admin/contenu.json) : une différence due à l'administration prend la date de sa
//    dernière modification ; toute autre différence non expliquée laisse la date inconnue (lastmod omis).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { contenuSignificatif, hacher } from '../scripts/lastmod.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [mode, DIR, ...args] = process.argv.slice(2);
if (!['rejouer', 'dater'].includes(mode) || !DIR) { console.error('usage : rejouer <dossier> | dater <dossier> <etat-avec-admin> <etat-sans-admin> [contenu-admin]'); process.exit(1); }
fs.mkdirSync(DIR, { recursive: true });
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();

function pagesIndexables(docs) {
  const R = {};
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name === 'index.html') {
    const rel = path.relative(docs, d).split(path.sep).join('/'); const p = rel ? rel + '/' : '';
    if (/^(appli|admin)\//.test(p)) continue;
    const html = fs.readFileSync(f, 'utf8');
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
    R[p] = contenuSignificatif(html); // texte, liens éditoriaux et données structurées
  } } };
  walk(docs); return R;
}

if (mode === 'rejouer') {
  const jours = new Map();
  for (const l of git('log', '--first-parent', '--format=%H %cd', '--date=format:%Y-%m-%d', 'origin/main').split('\n').reverse()) { const [h, d] = l.split(' '); jours.set(d, h); }
  const wt = path.join(DIR, '_worktree');
  if (!fs.existsSync(wt)) git('worktree', 'add', '--detach', wt, [...jours.values()][0]);
  const nm = path.join(ROOT, 'node_modules');
  for (const [d, h] of jours) {
    const out = path.join(DIR, `${d}.json.gz`); if (fs.existsSync(out)) continue;
    execFileSync('git', ['checkout', '-qf', h], { cwd: wt }); execFileSync('git', ['clean', '-fdq', '-e', 'node_modules'], { cwd: wt });
    if (fs.existsSync(nm) && !fs.existsSync(path.join(wt, 'node_modules'))) fs.symlinkSync(nm, path.join(wt, 'node_modules'));
    if (!fs.existsSync(path.join(wt, 'scripts', 'build.mjs'))) { console.log(d, h.slice(0, 8), 'pas de construction'); continue; }
    const env = { ...process.env }; delete env.CI; delete env.LASTMOD_ETAT;
    try { execFileSync('node', ['scripts/build.mjs'], { cwd: wt, env, stdio: 'ignore', timeout: 900000 }); } catch { console.log(d, h.slice(0, 8), 'échec de construction'); continue; }
    const R = pagesIndexables(path.join(wt, 'docs'));
    fs.writeFileSync(out, zlib.gzipSync(JSON.stringify(R)));
    console.log(d, h.slice(0, 8), Object.keys(R).length, 'pages');
  }
  git('worktree', 'remove', '--force', wt);
} else {
  const [avec, sans, admin] = args.map((f) => f && JSON.parse(fs.readFileSync(f, 'utf8')));
  const majAdmin = (Array.isArray(admin) ? admin : admin?.lignes || []).map((r) => String(r.maj || '').slice(0, 10)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().pop() || null;
  const jours = fs.readdirSync(DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.json\.gz$/.test(f)).sort();
  const date = {}; let prec = {};
  for (const f of jours) {
    const d = f.slice(0, 10); const R = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DIR, f))));
    const H = Object.fromEntries(Object.entries(R).map(([p, c]) => [p, hacher(c)]));
    for (const [p, h] of Object.entries(H)) if (prec[p] !== h) date[p] = d;
    prec = H;
  }
  const sortie = {}; const bilan = { historique: 0, admin: 0, inconnue: [] };
  for (const [p, { h }] of Object.entries(avec)) {
    let d = null;
    if (prec[p] === h) { d = date[p]; bilan.historique++; }
    else if (prec[p] && sans[p] && sans[p].h === prec[p] && majAdmin) { d = [date[p], majAdmin].sort().pop(); bilan.admin++; }
    else bilan.inconnue.push(p);
    sortie[p] = { h, d };
  }
  fs.writeFileSync(path.join(ROOT, 'data', 'lastmod.json'), JSON.stringify(sortie, null, 0).replace(/},"/g, '},\n"') + '\n');
  console.log(`dates établies : ${bilan.historique} par l'historique, ${bilan.admin} par l'administration ; inconnues : ${bilan.inconnue.length}`, bilan.inconnue.slice(0, 20));
}
