// Fabrique le contenu de l'application mobile (app/www) à partir du site déjà construit (docs/).
// Le site n'est jamais modifié : ce script lit docs/ et écrit seulement dans app/www/.
// Usage : node scripts/build.mjs (si besoin) puis node scripts/app-bundle.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { manifeste, versionMaintenant } from './app-contenu.mjs';
import { donneesAppli } from './app-donnees.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'docs');
const OUT = path.join(ROOT, 'app', 'www');
const SITE = 'https://gta6facile.fr/';

// lourds ou inutiles dans l'appli : les images HD restent sur le site (chargées à la demande)
const DISTANTS = ['catalogue-hd', 'photos-hd'];
const EXCLUS = new Set([...DISTANTS, 'admin', 'sw.js', 'ads.txt', 'CNAME', '.nojekyll', 'robots.txt', 'sitemap.xml', 'lastmod-etat.json', 'llms.txt', 'manifest.webmanifest']);

if (!fs.existsSync(path.join(SRC, 'index.html'))) { console.error('docs/ est vide : lance d\'abord node scripts/build.mjs'); process.exit(1); }
fs.rmSync(OUT, { recursive: true, force: true });

// Images : « site » (par défaut) = celles du site ; « originales » = toute image issue de Rockstar Games est remplacée
// par app/illustrations/<même chemin> si elle existe, sinon par une illustration neutre. Choix : variable APP_IMAGES
// ou fichier app/illustrations/MODE (une ligne : site ou originales). Voir app/ILLUSTRATIONS.md.
const IMAGES = (process.env.APP_IMAGES || (() => { try { return fs.readFileSync(path.join(ROOT, 'app', 'illustrations', 'MODE'), 'utf8').trim(); } catch { return 'site'; } })());
if (!['site', 'originales'].includes(IMAGES)) { console.error(`APP_IMAGES inconnu : ${IMAGES} (site ou originales)`); process.exit(1); }
// images d'origine Rockstar (crédits des données : « Rockstar Games, via … ») ; la carte (licence libre) et les icônes restent
const ROCKSTAR = /^(?:catalogue|catalogue-mini|photos|photos-lieux|vignettes)\/.+\.(?:webp|jpe?g|png|avif)$|^assets\/(?:glitch-|hx-|m-(?!carte)|og\.)[^/]*\.(?:webp|jpe?g|png|avif)$/;
const distants = new RegExp(`(?:\\.\\.?/)*(${[...DISTANTS, 'admin'].join('|')})/`, 'g');
// HD : sur le site (chargées à la demande) ; en mode « originales », la version locale remplacée (rien chez Rockstar)
const versDistant = (m, d) => (IMAGES === 'originales' && d !== 'admin' ? m.replace(`${d}/`, `${d.replace(/-hd$/, '')}/`) : `${SITE}${d}/`);
// mode « originales » : la mention « Image : Rockstar Games… » ne doit plus accompagner une illustration remplacée
const sansCreditRockstar = (h) => h
  .replace(/(<(p|figcaption) class="veh-credit"[^>]*>)[\s\S]*?(<\/\2>)/g, '$1Illustration : GTA 6 Facile$3')
  .replace(/Photos : Rockstar Games[^<.]*\./g, 'Illustrations : GTA 6 Facile.');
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

// barre du bas de l'appli, identique à la nouvelle interface : Accueil, Carte, Recherche (bouton central), Guides, Profil
const SVG = (d) => `<svg class="ic " viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ONGLETS = [
  ['index.html#/', 'Accueil', '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>', (p) => p === 'index.html' || p === 'guide.html'],
  ['carte/', 'Carte', '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>', (p) => /^(carte|lieux)\//.test(p)],
  ['index.html#/recherche', 'Chercher', '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', () => false, 'tab--fab'],
  ['index.html#/guides', 'Guides', '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h5"/>', (p) => /^(astuces|glitchs|dossiers|missions|codes|collection|vehicules|armes|encyclopedie|actualites)\//.test(p)],
  ['index.html#/profil', 'Profil', '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', (p) => /^(compte|favoris)\//.test(p)],
];
const barre = (rel, R) => `<nav class="tabbar tabbar--appli" aria-label="Navigation principale">${ONGLETS.map(([u, t, d, actif, cl]) =>
  `<a class="tab${cl ? ' ' + cl : ''}" href="${R}${u}"${actif(rel) ? ' aria-current="page"' : ''}${cl ? ` aria-label="${t}"` : ''}>${SVG(d)}<span>${t}</span></a>`).join('')}</nav>`;

let n = { html: 0, autres: 0, octets: 0, liens: 0, barres: 0 };
// encyclopédie : fiches dont le contenu révèle l'histoire (catégories des données du site)
const SPOIL_ENC = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'encyclopedie.json'), 'utf8')).filter((e) => ['personnages', 'histoire'].includes(e.cat)).map((e) => e.slug));
function traiterHtml(t, rel) {
  const prof = rel.split('/').length - 1, R = prof ? '../'.repeat(prof) : './';
  // Réserver les métadonnées des moteurs de recherche et des réseaux sociaux au site.
  // Garder les données applicatives (application/json), les scripts et les styles intacts.
  t = t.replace(/<script type="application\/ld\+json">[^<]*<\/script>\n?/g, '')
    .replace(/<meta (?:property="og:|name="twitter:)[^>]*>\n?/g, '');
  t = t.replace(distants, versDistant);
  if (IMAGES === 'originales') t = sansCreditRockstar(t);
  t = t.replace(/<link rel="manifest"[^>]*>\n?/g, ''); // sans manifeste, le service worker du site ne s'installe pas
  t = t.replace(/<script[^>]*(?:adsbygoogle|pagead2)[^>]*>(?:<\/script>)?\n?/g, ''); // pas d'AdSense dans l'appli
  t = t.replace(/<button class="foot-cmp"[^>]*>[^<]*<\/button>/g, ''); // ni le bouton de consentement AdSense (l'appli a son propre consentement AdMob)
  t = t.replace(/<meta name="google-adsense-account"[^>]*>\n?/g, '');
  t = t.replace(/(http-equiv="refresh" content="0; url=|location\.replace\(")([^"]*\/)"/g, '$1$2index.html"'); // redirections des fiches regroupées : vers le fichier, pas le dossier
  t = t.replace(/<meta http-equiv="refresh"[^>]*>/g, '');
  // encyclopédie : fiches « personnages » et « histoire » floutables en mode sans spoiler (appli.js)
  { const m = rel.match(/^encyclopedie\/([a-z0-9-]+)\/index\.html$/); if (m && SPOIL_ENC.has(m[1])) t = t.replace('<article class="wrap fiche"', '<article data-spoil-zone class="wrap fiche"'); } // l'appli refuse les meta refresh (contrôle de sécurité) : la redirection passe par le script et le lien
  t = t.replace(/<nav class="tabbar"[\s\S]*?<\/nav>/, () => { n.barres++; return barre(rel, R); });
  t = t.replace(/\b(href)="([^"]*)"/g, (all, a, v) => { const w = versIndex(v); if (w !== v) n.liens++; return `${a}="${w}"`; });
  // natif.js en tête, avant les scripts du site : il doit précéder leurs fetch() et le chargement de Supabase
  t = t.replace('<head>', `<head>${rel === 'index.html' ? FILET : ''}<script src="${R}assets/natif.js"></script>`);
  if (t.includes('tabbar--appli')) {
    t = t.replace('</head>', `<link rel="stylesheet" href="${R}assets/appli.css"></head>`); // ajustements propres à l'appli
    // poids (lot 3, 31/12) : les icônes en ligne répètent les mêmes attributs de tracé (~110 octets × 100 000 icônes, environ 11 Mo) ;
    // ils sont retirés des icônes « ic » qui ont exactement les valeurs par défaut, rétablies par appli.css (:where, spécificité nulle,
    // donc toute règle existante garde la main, comme face aux attributs). Rendu identique ; le site n'est pas modifié.
    t = t.replace(/<svg class="ic( [^"]*)?"([^>]*)>/g, (all, c, a) => {
      const D = [' focusable="false"', ' fill="none"', ' stroke="currentColor"', ' stroke-width="2"', ' stroke-linecap="round"', ' stroke-linejoin="round"'];
      if (!D.slice(1).every((x) => a.includes(x))) return all;
      n.svgAllege = (n.svgAllege || 0) + 1; return `<svg class="ic${c || ''}"${D.reduce((v, x) => v.replace(x, ''), a)}>`;
    });
    // menu « bureau » du site : caché sous 900 px par le site et au-delà par appli.css, donc jamais visible dans l'appli (environ 1,4 Mo)
    t = t.replace(/<nav class="nav-desktop"[\s\S]*?<\/nav>/, '');
    // pied de page du site : logo, menu et réseaux sont masqués dans l'appli (appli.css, sans condition) ; leur balisage est retiré (environ 2,5 Mo)
    t = t.replace(/(<footer class="foot">[\s\S]*?<\/footer>)/, (pied) => { const r = pied.replace(/<a class="brand brand--foot"[\s\S]*?<\/a>/, '').replace(/<nav aria-label="Pied de page">[\s\S]*?<\/nav>/, '').replace(/<div class="foot-social"[^>]*>(?:(?!<div)[\s\S])*?<\/a>\s*<\/div>/, '');
      if (r !== pied) n.pieds = (n.pieds || 0) + 1; return r; });
    // bouton Retour en tête de l'en-tête (pas de barre de navigateur dans l'appli) ; géré par appli.js (dans natif.js)
    t = t.replace('<header class="top">', `<header class="top"><button class="appli-retour" type="button" data-retour="${R}index.html#/guides" aria-label="Retour">${SVG('<path d="M15 6l-6 6 6 6"/>')}</button>`);
  }
  if (rel === 'carte/index.html') t = t.replace(/<html\b/, '<html data-appli="carte"').replace('</head>', `<link rel="stylesheet" href="${R}assets/appli-carte.css"><link rel="stylesheet" href="${R}assets/appli-carte-l4.css"></head>`).replace('</body>', `<script src="${R}assets/appli-carte.js" defer></script><script src="${R}assets/appli-carte-l4.js" defer></script></body>`); // repère seul, voisins, vue rendue (appli seulement)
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
    else if (/\.(css|js)$/.test(rel)) { fs.writeFileSync(vers, fs.readFileSync(de, 'utf8').replace(distants, versDistant)); n.autres++; }
    else { fs.copyFileSync(de, vers); n.autres++; }
    n.octets += fs.statSync(vers).size;
  }
}
fs.mkdirSync(OUT, { recursive: true });
copier('');
if (IMAGES === 'originales') {
  const ILL = path.join(ROOT, 'app', 'illustrations');
  const c = { propres: 0, neutres: 0 };
  const tout = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tout(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of tout(OUT)) {
    const rel = path.relative(OUT, f).split(path.sep).join('/');
    if (!ROCKSTAR.test(rel)) continue;
    const propre = path.join(ILL, rel), ext = path.extname(rel).slice(1).replace('jpeg', 'jpg');
    if (fs.existsSync(propre)) { fs.copyFileSync(propre, f); c.propres++; }
    else { fs.copyFileSync(path.join(ILL, `_neutre.${ext === 'avif' ? 'webp' : ext}`), f); c.neutres++; }
  }
  console.log(`images Rockstar remplacées : ${c.propres} illustrations originales, ${c.neutres} illustrations neutres`);
}
// contrôle des pages reçues + couche appli, dans un seul fichier chargé en tête de page
const lire = (...f) => fs.readFileSync(path.join(ROOT, 'app', ...f), 'utf8');
// Mon garage : dans l'appli, le lien de partage doit viser le site (l'adresse locale de l'appli ne s'ouvre pas ailleurs)
{ const g = path.join(OUT, 'assets', 'garage.js'); if (fs.existsSync(g)) { const t = fs.readFileSync(g, 'utf8'), v = "location.origin + location.pathname + '#v='";
  if (!t.includes(v)) { console.error('garage.js : lien de partage introuvable'); process.exit(1); }
  fs.writeFileSync(g, t.replace(v, `'${SITE}mon-garage/#v='`)); } }
// version 1.0.0 des stores : sans publicité ni achat (sans-commerce.js : version affichée + statistiques anonymes).
// commerce.js et vendor/admob.js restent dans le dépôt pour une réintégration ultérieure (app/MONETISATION.md), mais ne sont pas livrés.
// mesure du site neutralisée dans l'appli : aucune requête vers le compteur du site, même après une mise à jour distante
fs.writeFileSync(path.join(OUT, 'assets', 'mesure.js'), lire('mesure-appli.js'));
fs.writeFileSync(path.join(OUT, 'assets', 'natif.js'), [`window.NATIF_IMAGES = '${IMAGES}';`, lire('verif-page.js'), lire('natif.js'), lire('sans-commerce.js'), lire('ui', 'appli.js')].join('\n'));
// nouvelle interface de l'appli (app/ui, refonte) : l'accueil du site devient guide.html (rien n'est perdu),
// index.html devient l'interface de l'appli ; ses données viennent des mêmes sources que le site (scripts/app-donnees.mjs)
{
  fs.renameSync(path.join(OUT, 'index.html'), path.join(OUT, 'guide.html'));
  fs.writeFileSync(path.join(OUT, 'index.html'), lire('ui', 'index.html').replace('<head>', `<head>${FILET}<script src="assets/natif.js"></script>`));
  for (const f of ['ui.css', 'ui.js', 'appli.css']) fs.copyFileSync(path.join(ROOT, 'app', 'ui', f), path.join(OUT, 'assets', f));
  // illustrations thématiques HD fournies par le propriétaire (app/ui/illu/<nom>.webp) ; la liste indique à l'interface quels emplacements sont remplis
  { const dI = path.join(ROOT, 'app', 'ui', 'illu'), L = fs.existsSync(dI) ? fs.readdirSync(dI).filter((f) => /^[a-z0-9-]+\.webp$/.test(f)) : [];
    fs.mkdirSync(path.join(OUT, 'assets', 'illu'), { recursive: true }); L.forEach((f) => fs.copyFileSync(path.join(dI, f), path.join(OUT, 'assets', 'illu', f)));
    fs.writeFileSync(path.join(OUT, 'assets', 'illu.json'), JSON.stringify(L.map((f) => f.slice(0, -5)))); }
  // carte de l'appli : la copie embarquée de carte.js expose son état à appli-carte.js (le fichier du site reste intact)
  for (const f of ['appli-carte.css', 'appli-carte.js', 'appli-carte-l4.css', 'appli-carte-l4.js']) fs.copyFileSync(path.join(ROOT, 'app', 'ui', f), path.join(OUT, 'assets', f));
  const fc = path.join(OUT, 'assets', 'carte.js'); let cj = fs.readFileSync(fc, 'utf8');
  const A1 = 'visible(f, o2.fly ? 1050 : 380); return r; },', A2 = '\n})();';
  if (!cj.includes(A1) || !cj.trimEnd().endsWith('})();')) { console.error('carte.js : points d\'accroche de l\'appli introuvables (repère seul)'); process.exit(1); }
  cj = cj.replace(A1, 'visible(f, o2.fly ? 1050 : 380); if (window.__CARTE_SEL) window.__CARTE_SEL(f, o2); return r; },');
  // vue initiale de l'appli (dernière position volontaire validée, sinon Leonida entière) appliquée dès la création de la carte, sans saut visible
  const A3 = 'onView: countView, onCluster: openCluster\n    });\n';
  if (!cj.includes(A3)) { console.error('carte.js : point d\'accroche de l\'appli introuvable (vue initiale)'); process.exit(1); }
  // regroupement ouvert et vue déplacée : signalés à appli-carte.js (feuille masquée, liste périmée refermée, feuille tenue à jour)
  // appuis rapides : un appui sur la carte juste après l'ouverture d'une liste ou d'un repère ne la referme pas aussitôt
  const A4 = 'onBlank: () => { menuReg(false); closePanel(); },';
  if (!cj.includes(A4)) { console.error('carte.js : point d\'accroche de l\'appli introuvable (appui sur la carte)'); process.exit(1); }
  cj = cj.replace(A4, 'onBlank: () => { if (window.__CARTE_BLANC && !window.__CARTE_BLANC()) return; menuReg(false); closePanel(); },');
  cj = cj.replace(A3, 'onView: () => { countView(); if (window.__CARTE_VUE) window.__CARTE_VUE(); }, onCluster: (m) => { openCluster(m); if (window.__CARTE_GRP) window.__CARTE_GRP(m); }\n    });\n' + '    if (window.__CARTE_INIT) window.__CARTE_INIT(atlas);\n');
  cj = cj.trimEnd().slice(0, -A2.length) + "\n  window.__CARTE = { get atlas() { return atlas; }, get cats() { return cats; }, state, sel, subs, opt, solo, unsolo, applyFilter, comptes, closePanel, openResults, indice, statutDe, precisionTxt, secteur, sousNom, get statuts() { return STATUTS; }, get trouves() { return trouves; }, search, passe, passeOpt, dans, scDe, objetsCol, planCollecte, estFav, lireFavs, marquer, snack, resultats, fitResults };\n})();\n";
  fs.writeFileSync(fc, cj);
  // gestes tactiles de la copie embarquée d'atlas.js (le site reste intact) : un doigt bouge toujours un peu pendant un appui
  // (tolérance de 10 px au toucher au lieu de 5, sinon l'appui sur un repère devient un petit glissement de la carte) ; après
  // un pincement, la vitesse du doigt restant repart de zéro (sinon l'élan calculé depuis l'ancienne position fait sauter la carte)
  { const fa = path.join(OUT, 'assets', 'atlas.js'); let aj = fs.readFileSync(fa, 'utf8');
    const G = [
      // dézoom (refonte du 31/12) : sur téléphone, à l'échelle d'une région, groupes plus espacés (moins de gros cercles, noms
      // des zones lisibles) ; nombres exacts inchangés (aucun repère retiré), coordonnées réelles jamais déplacées
      ['const R = 38, taille', 'const R = W < 700 ? (cam.s < 0.06 ? 96 : cam.s < 0.15 ? 76 : cam.s < 0.3 ? 52 : 38) : 38, taille'], // lot 2 : encore moins de groupes en vue de région
      ['if (!moved && Math.hypot(dx, dy) > 5) {', 'if (!moved && Math.hypot(dx, dy) > (e.pointerType === \'mouse\' ? 5 : 10)) {'],
      ["pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, m: toWorld((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top) }; moved = true;", "pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, m: toWorld((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top) }; moved = true; vel = { x: 0, y: 0, t: 0, px: 0, py: 0 };"],
      ["} else if (pts.size === 1) { const [id, p] = [...pts.entries()][0]; start = { x: p.x, y: p.y, cx: cam.x, cy: cam.y, id }; }", "} else if (pts.size === 1) { const [id, p] = [...pts.entries()][0]; start = { x: p.x, y: p.y, cx: cam.x, cy: cam.y, id }; vel = { x: 0, y: 0, t: 0, px: p.x, py: p.y }; if (stage.hasPointerCapture(id)) render(true); }"], // fin d'un pincement, un doigt encore posé : regroupements du zoom atteint
      // fluidité : la position de la carte à l'écran est lue une fois par geste (la relire à chaque mouvement du doigt forçait
      // le navigateur à recalculer toute la mise en page à chaque image)
      ["if (e.pointerType === 'mouse' && e.button !== 0) return;", "if (e.pointerType === 'mouse' && e.button !== 0) return; stage._r = null;"],
      ["      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });\n      const r = stage.getBoundingClientRect();", "      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });\n      const r = stage._r || (stage._r = stage.getBoundingClientRect());"],
      // fluidité : quand le niveau détaillé du fond couvre tout l'écran (images chargées, fondu terminé), les niveaux plus
      // grossiers cachés dessous ne sont plus repeints (jusqu'à 3 couches peintes à chaque image sur tablette) ; ailleurs
      // (bords de la carte, images en cours de chargement) rien ne change
      ['      for (let L = Math.min(1, want); L <= want; L++) {', `      let plein = want > 0;
      if (plein) { const span = T.tileSize / ((1024 * 2 ** want) / T.monde), tx0 = Math.floor((wx0 + T.zero) / span), tx1 = Math.floor((wx1 + T.zero) / span), ty0 = Math.floor((T.zero - wy1) / span), ty1 = Math.floor((T.zero - wy0) / span);
        for (let ty = ty0; plein && ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const im = imgs.get(want + '/' + tx + '_' + ty); if (!levels[want].set.has(tx + '_' + ty) || !im || !im._ok || (FONDU && now - im._ok < FONDU)) { plein = false; break; } } }
      for (let L = Math.min(1, want); L <= want; L++) {`],
      ['ctx.globalAlpha = a; ctx.drawImage(im, sx, sy, size + 1, size + 1);', 'if (plein && L !== want) continue; ctx.globalAlpha = a; ctx.drawImage(im, sx, sy, size + 1, size + 1);'],
      // fluidité : pendant un glissement sans changement de zoom, la couche des repères se déplace d'un seul bloc (une seule
      // transformation par image au lieu d'une par repère) ; positions identiques au pixel près, recalculées repère par repère
      // dès que le zoom, la taille ou les marges changent, et à l'arrêt
      ['    function place() {', `    let base = null;
    function glisser() {
      const pl = pad.left + ',' + pad.top + ',' + pad.right + ',' + pad.bottom;
      if (base && base.s === cam.s && base.W === W && base.H === H && base.pl === pl) { layer.style.transform = \`translate3d(\${(base.x - cam.x) * cam.s}px,\${(cam.y - base.y) * cam.s}px,0)\`; return; }
      place();
    }
    function place() {
      layer.style.transform = ''; base = { x: cam.x, y: cam.y, s: cam.s, W, H, pl: pad.left + ',' + pad.top + ',' + pad.right + ',' + pad.bottom };`],
      // zoom (pincement, boutons, double appui, molette) : les regroupements sont recalculés PENDANT le geste dès que le zoom a
      // changé de 20 % depuis le dernier calcul (avant : seulement au lâcher, d'où des groupes de l'ancien niveau superposés ou
      // pas encore séparés). Cadence adaptée au coût du calcul sur l'appareil (au plus 1/6 du temps), aucun calcul pendant un
      // simple glissement. Un doigt posé sur la carte est d'abord capturé par elle : un repère remplacé sous le doigt ne coupe pas le geste.
      ['lastCenter = key; build(); } else place();', `lastCenter = key; build(); } else if (Math.abs(Math.log(cam.s / builtS)) > .2 && performance.now() - zReb > zPas && [...pts.keys()].every((id) => stage.hasPointerCapture(id))) { const t0 = performance.now(); build(); zReb = performance.now(); zPas = Math.max(90, (zReb - t0) * 6); } else glisser();`],
      ['    let lastCenter = \'\';', '    let lastCenter = \'\', zReb = 0, zPas = 90;'],
      ["pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, m: toWorld((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top) }; moved = true; vel = { x: 0, y: 0, t: 0, px: 0, py: 0 };", "pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, m: toWorld((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top) }; moved = true; vel = { x: 0, y: 0, t: 0, px: 0, py: 0 }; for (const id of pts.keys()) try { stage.setPointerCapture(id); } catch (err) { /* */ }"],
      // geste interrompu par le système (appel, centre de contrôle, passage en arrière-plan) sans « pointerup » : les doigts
      // fantômes sont oubliés (sinon la carte se croyait toujours touchée et ne recalculait plus les regroupements)
      ["if (e.pointerType === 'mouse' && e.button !== 0) return; stage._r = null;", "if (e.pointerType === 'mouse' && e.button !== 0) return; stage._r = null; if (e.isPrimary && pts.size) oublier(false);"],
      ['    stage.addEventListener(\'pointerup\', up);', `    function oublier(redessiner) { if (!pts.size) return; pts.clear(); pinch = null; start = null; moved = false; stage.classList.remove('is-drag'); if (redessiner) render(true); }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') oublier(true); }); addEventListener('pagehide', () => oublier(true));
    stage.addEventListener('pointerup', up);`],
      // ouverture ou fermeture d'un panneau (marges de la carte modifiées) : la carte reste immobile à l'écran au lieu de sauter
      ['setPad(p) { Object.assign(pad, p); measure(); render(true); },', 'setPad(p) { const ax = fx(), ay = fy(); Object.assign(pad, p); measure(); if (!anim) { cam.x += (fx() - ax) / cam.s; cam.y -= (fy() - ay) / cam.s; } render(true); },'],
      ['vel = { x: (e.clientX - vel.px) / dt, y: (e.clientY - vel.py) / dt, t: now, px: e.clientX, py: e.clientY };', 'vel = vel.t ? { x: (e.clientX - vel.px) / dt, y: (e.clientY - vel.py) / dt, t: now, px: e.clientX, py: e.clientY } : { x: 0, y: 0, t: now, px: e.clientX, py: e.clientY };'],
    ];
    for (const [a, b] of G) { if (!aj.includes(a)) { console.error('atlas.js : point d\'accroche des gestes introuvable : ' + a.slice(0, 50)); process.exit(1); } aj = aj.replace(a, b); }
    fs.writeFileSync(fa, aj); }
  // charte de l'appli (#12EBD0) : les copies embarquées des feuilles du site passent du rose au turquoise ; les fonds deviennent
  // un turquoise foncé pour garder un texte blanc lisible. Le site et ses fichiers ne changent pas.
  for (const f of fs.readdirSync(path.join(OUT, 'assets')).filter((x) => x.endsWith('.css') && !/^(ui|appli|appli-carte)\.css$/.test(x))) {
    const fp = path.join(OUT, 'assets', f); let c = fs.readFileSync(fp, 'utf8');
    c = c.replace(/(background(?:-color|-image)?\s*:[^;{}]*)/gi, (decl) => decl.replace(/#ff2bd6|#ff2d87/gi, '#0B8F80').replace(/#8a3ffc|#9b5cff/gi, '#0A6F66').replace(/rgba?\(\s*255\s*,\s*4[35]\s*,\s*(?:214|135)/g, 'rgba(11, 143, 128'));
    c = c.replace(/#ff2bd6|#ff2d87/gi, '#12EBD0').replace(/#8a3ffc|#9b5cff/gi, '#0FB8A3').replace(/rgba?\(\s*255\s*,\s*4[35]\s*,\s*(?:214|135)/g, 'rgba(18, 235, 208');
    fs.writeFileSync(fp, c);
  }
  // comptes dans l'appli : jamais de mélange entre deux comptes sur un même appareil (copie embarquée de compte.js ; le site reste intact)
  {
    const fp = path.join(OUT, 'assets', 'compte.js'); let cs = fs.readFileSync(fp, 'utf8');
    const S1 = "    if (ls.get(UID) !== user.id) { // première connexion de ce compte sur cet appareil\n      ecrireLocal(fusion(baseCompte(), distant));";
    const S2 = "$('[data-auth-out]', page).addEventListener('click', async () => { if (ls.get(ATTENTE)) await envoyer().catch(() => {}); await sb.auth.signOut(); ls.set(ANCIEN, ls.get(UID) || ''); ls.del(UID); ls.del(ATTENTE); ls.del(BASE); user = null;";
    const S3 = "      await sb.auth.signOut(); ls.del(UID); ls.del(ATTENTE); ls.del(BASE); ls.del(ANCIEN); user = null; afficher(); vue('connexion'); toast('Compte supprimé');";
    const S4 = '  async function synchroniser() {';
    const S5 = "    sessionStorage.removeItem('lg:rechargé');\n  }";
    if (![S1, S2, S3, S4, S5].every((x) => cs.split(x).length === 2)) { console.error("compte.js : points d'accroche de l'appli introuvables (séparation des comptes)"); process.exit(1); }
    cs = cs.replace(S4, `  // appli : données personnelles propres à l'appareil (clés gf:) suivies avec le compte
  const PERSO = ['gf:obj', 'gf:etapes', 'gf:epingles', 'gf:hist', 'gf:reprendre', 'gf:profil', 'gf:vus', 'gf:plustard', 'gf:reperes', 'gf:vedette', 'gf:ea-maj', 'gf:ea-base'];
  const perso = () => Object.fromEntries(PERSO.map((k) => [k, ls.get(k)]).filter(([, v]) => v != null));
  const viderPerso = () => PERSO.forEach((k) => ls.del(k));
  const mettreDeCote = (id) => ls.set('gf:sauve:' + id, JSON.stringify({ d: local(), gf: perso(), ts: Date.now() }));
  async function quitterCompte(envoi) {
    const id = user && user.id;
    if (envoi && ls.get(ATTENTE)) await envoyer().catch(() => {});
    if (envoi && id && (ls.get(ATTENTE) || Object.keys(perso()).length)) mettreDeCote(id); // non envoyé ou propre à l'appareil : gardé pour ce compte, rien n'est perdu
    await sb.auth.signOut(); ls.del(UID); ls.del(ATTENTE); ls.del(BASE); ls.del(ANCIEN); user = null;
    ecrireLocal({}); viderPerso(); // l'appareil repart vide : le compte suivant ne reçoit rien du précédent
  }
` + S4);
    cs = cs.replace(S1, `    const ancien = ls.get(UID);
    if (ancien !== user.id) { // première connexion de ce compte sur cet appareil
      let base = local();
      if (ancien) { mettreDeCote(ancien); base = {}; viderPerso(); } // données d'un autre compte : mises de côté pour lui, jamais versées ici
      const sv = lire('gf:sauve:' + user.id, null);
      if (sv) { base = fusion(base, sv.d || {}); Object.entries(sv.gf || {}).forEach(([k, v]) => { if (ls.get(k) == null) ls.set(k, v); }); ls.del('gf:sauve:' + user.id); }
      ecrireLocal(fusion(base, distant));`);
    // profil de l'appli (pseudo, avatar, bannière), repères, historique et lectures différées : table public.espace_appli
    // (migration app/supabase/espace-appli.sql). Tant que la table n'existe pas, rien n'est tenté pendant 24 h.
    // Profil, repères et « plus tard » : la version modifiée en dernier l'emporte (dates gf:ea-maj) ; historique : réunion, 40 plus récents.
    cs = cs.replace(S5, `    await syncAppli();
` + S5);
    cs = cs.replace(S4, `  const EA = { profil: 'gf:profil', reperes: 'gf:reperes', vus: 'gf:vus', plustard: 'gf:plustard' };
  // fusion élément par élément : réunion des deux côtés, l'élément le plus récent l'emporte ; avec l'état commun
  // de la dernière synchronisation (gf:ea-base), un élément retiré d'un côté reste retiré (pas de résurrection)
  const m3 = (A, B, Z, cle, ts) => { const zs = Z ? new Set(Z.map(String)) : null, a = new Map(), b = new Map(), r = new Map();
    (A || []).forEach((x) => a.set(String(cle(x)), x)); (B || []).forEach((x) => b.set(String(cle(x)), x));
    for (const [c, x] of [...a, ...b]) { if (zs && zs.has(c) && !(a.has(c) && b.has(c))) continue; const y = r.get(c); if (!y || (ts && (ts(x) || 0) > (ts(y) || 0))) r.set(c, x); }
    return [...r.values()]; };
  const mObj = (A, B, Z) => { const r = {}; for (const k of new Set([...Object.keys(A || {}), ...Object.keys(B || {})])) { const v = m3((A || {})[k], (B || {})[k], Z && Z[k], (x) => x); if (v.length) r[k] = v; } return r; };
  async function syncAppli() {
    if (!user || Date.now() - Number(ls.get('gf:ea-absent') || 0) < 864e5) return;
    let { data, error } = await sb.from('espace_appli').select('profil,reperes,vus,plustard,perso').eq('user_id', user.id).maybeSingle();
    let sansPerso = false;
    if (error && /perso/.test(error.message || '')) { sansPerso = true; ({ data, error } = await sb.from('espace_appli').select('profil,reperes,vus,plustard').eq('user_id', user.id).maybeSingle()); }
    if (error) { if (/42P01|PGRST20[45]|does not exist|schema cache/i.test((error.code || '') + ' ' + (error.message || ''))) ls.set('gf:ea-absent', String(Date.now())); return; }
    const Z = lire('gf:ea-base', null), majL = lire('gf:ea-maj', {}), majD = (data && data.profil && data.profil._maj) || {}, d = data || {};
    // profil : la modification la plus récente l'emporte (dates gf:ea-maj)
    const pL = lire(EA.profil, null), pD = d.profil || null, prof = Object.assign({}, (pD && (pL == null || (majD.profil || 0) > (majL.profil || 0))) ? pD : (pL || {})); delete prof._maj;
    const maj = { profil: Math.max(majD.profil || 0, majL.profil || 0) };
    const reperes = m3(lire(EA.reperes, []), d.reperes, Z && Z.reperes, (x) => x.id, (x) => x.ts);
    const plustard = m3(lire(EA.plustard, []), d.plustard, Z && Z.plustard, (x) => x.h, (x) => x.ts);
    const vm = new Map(); [...(d.vus || []), ...lire(EA.vus, [])].forEach((x) => { if (x && x.h && (!vm.has(x.h) || vm.get(x.h).ts < x.ts)) vm.set(x.h, x); });
    const vus = [...vm.values()].sort((a, b) => b.ts - a.ts).slice(0, 40);
    // étapes des astuces, objectifs des missions, épingles, véhicule en vedette du garage
    const P = d.perso || {}, vedL = lire('gf:vedette', null), vedZ = Z ? Z.vedette : undefined;
    const perso = { etapes: mObj(lire('gf:etapes', {}), P.etapes, Z && Z.etapes), obj: mObj(lire('gf:obj', {}), P.obj, Z && Z.obj),
      epingles: m3(lire('gf:epingles', []), P.epingles, Z && Z.epingles, (x) => x).map(String),
      vedette: (vedL != null && vedL !== vedZ) ? vedL : (P.vedette != null ? P.vedette : vedL) };
    if (Object.keys(prof).length) ls.set(EA.profil, JSON.stringify(prof));
    ls.set(EA.reperes, JSON.stringify(reperes)); ls.set(EA.plustard, JSON.stringify(plustard)); ls.set(EA.vus, JSON.stringify(vus));
    ls.set('gf:etapes', JSON.stringify(perso.etapes)); ls.set('gf:obj', JSON.stringify(perso.obj)); ls.set('gf:epingles', JSON.stringify(perso.epingles)); if (perso.vedette != null) ls.set('gf:vedette', JSON.stringify(perso.vedette));
    ls.set('gf:ea-maj', JSON.stringify(maj));
    const ligne = { user_id: user.id, profil: Object.assign({}, prof, { _maj: maj }), reperes, vus, plustard, maj: new Date().toISOString() };
    if (!sansPerso) ligne.perso = perso;
    const { error: e2 } = await sb.from('espace_appli').upsert(ligne);
    if (!e2) ls.set('gf:ea-base', JSON.stringify({ reperes: reperes.map((x) => x.id), plustard: plustard.map((x) => x.h), epingles: perso.epingles, etapes: perso.etapes, obj: perso.obj, vedette: perso.vedette }));
  }
` + S4);
    cs = cs.replace(S2, "$('[data-auth-out]', page).addEventListener('click', async () => { await quitterCompte(true);");
    cs = cs.replace(S3, "      await quitterCompte(false); afficher(); vue('connexion'); toast('Compte supprimé');");
    fs.writeFileSync(fp, cs);
  }
  const d = donneesAppli(SRC); fs.mkdirSync(path.join(OUT, 'data'), { recursive: true }); fs.writeFileSync(path.join(OUT, 'data', 'ui-donnees.json'), JSON.stringify(d)); // donnée : mise à jour à distance sans nouvelle version
  console.log(`interface appli : ${d.vehicules.length} véhicules (photo ${d.vehicules.filter((v) => v.pg || v.im || v.ip).length} dont GTABase ${d.vehicules.filter((v) => v.pg).length}, statistiques ${d.vehicules.filter((v) => v.st).length}, prix ${d.vehicules.filter((v) => v.px).length}) · ${d.armes.length} armes (photo ${d.armes.filter((w) => w.ph).length}, statistiques ${d.armes.filter((w) => w.st).length}) · ${d.missions.length} missions`);
}
// outil d'administration du site : jamais utilisé par l'appli (sa page est exclue), donc pas livré
fs.rmSync(path.join(OUT, 'assets', 'admin.js'), { force: true });
// vignettes d'accueil hx-<photo> (scripts/vignettes-accueil.py) jamais affichées : le carrousel utilise ses propres visuels,
// et ph() du build ne les choisit que pour une photo de fond, aujourd'hui aucune. Originaux gardés en réserve dans src/img/.
// Si une carte d'accueil en réutilise une, le build échoue plutôt que d'afficher une image absente.
{
  const HX = ['jets-militaires', 'kayak-crest', 'progen-emerus-royal-ruby', 'vapid-stanier-55'].map((n) => `hx-${n}.webp`);
  const texte = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? texte(path.join(d, e.name)) : /\.(?:html|css|js|json)$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const q of texte(OUT)) { const s = fs.readFileSync(q, 'utf8'); for (const f of HX) if (s.includes(f)) throw new Error(`${f} est utilisée par ${path.relative(OUT, q)} : ne pas la retirer`); }
  for (const f of HX) fs.rmSync(path.join(OUT, 'assets', f), { force: true });
}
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
  Object.assign(REDUITES, JSON.parse(execFileSync('python3', [path.join(ROOT, 'app', 'reduire-images.py'), OUT, '1280', 'catalogue', 'photos'], { maxBuffer: 64e6, env: { ...process.env, QUALITE_WEBP: '78' } }).toString()));
  // miniatures des listes (catalogue-mini, 960 px sur le site) : 720 px suffisent aux cartes de l'appli (2 colonnes sur téléphone,
  // 3 sur iPad) ; la photo plein écran de la fiche reste en 1280 px
  Object.assign(REDUITES, JSON.parse(execFileSync('python3', [path.join(ROOT, 'app', 'reduire-images.py'), OUT, '720', 'catalogue-mini'], { maxBuffer: 64e6, env: { ...process.env, QUALITE_WEBP: '78' } }).toString()));
  const gain = Object.keys(REDUITES).reduce((s, rel) => s + fs.statSync(path.join(SRC, rel)).size - REDUITES[rel].taille, 0);
  n.octets = avant - gain;
  console.log(`images réduites (1280 px, miniatures 720 px) : ${Object.keys(REDUITES).length}, ${(gain / 1048576).toFixed(1)} Mo gagnés`);
}
fs.writeFileSync(path.join(OUT, 'assets', 'images-reduites.json'), JSON.stringify(REDUITES));
// photos GTABase de l'appli (app/photos-gtabase : véhicules v/, armes a/) : embarquées, disponibles hors connexion
{
  const src = path.join(ROOT, 'app', 'photos-gtabase');
  if (fs.existsSync(src)) {
    // armes : quand la rubrique Armes du site fournit ses photos (data/photos-armes.json, photos/armes/ déjà embarqué), pas de copie en double
    // véhicules : idem quand le site a retenu les meilleures photos GTABase (data/photos-gtabase-vehicules.json)
    const types = [['v', 'photos-gtabase-vehicules.json'], ['a', 'photos-armes.json']].filter(([, f]) => !fs.existsSync(path.join(ROOT, 'data', f))).map(([t]) => t);
    let o = 0, k = 0; for (const t of types) { fs.cpSync(path.join(src, t), path.join(OUT, 'assets', 'pg', t), { recursive: true }); for (const x of fs.readdirSync(path.join(src, t))) { o += fs.statSync(path.join(src, t, x)).size; k++; } }
    n.octets += o; console.log(`photos GTABase : ${k}, ${(o / 1048576).toFixed(1)} Mo`);
  }
}
// vignettes légères des galeries (mémoire et fluidité) : générées après la réduction, à partir des mêmes images
{
  const r = JSON.parse(execFileSync('python3', [path.join(ROOT, 'app', 'vignettes-ui.py'), OUT]).toString());
  // liste des vignettes présentes dans CE paquet (code) : une fiche reçue plus tard à distance, sans vignette, prend l'image du site
  fs.writeFileSync(path.join(OUT, 'assets', 'vg.json'), JSON.stringify(fs.readdirSync(path.join(OUT, 'assets', 'vg')).filter((x) => x.endsWith('.webp')).map((x) => x.slice(0, -5)).sort()));
  n.octets += r.octets; console.log(`vignettes des galeries : ${r.vignettes}, ${(r.octets / 1048576).toFixed(1)} Mo`);
}
// contenu de référence embarqué : point de départ des mises à jour de données et du retour arrière
{
  // empreintes des images = celles du site : la mise à jour différentielle ne retélécharge pas les images réduites
  const { manifeste: m, regles: r } = manifeste(OUT, versionMaintenant(), SRC);
  for (const f of Object.values(m.fichiers)) delete f.src;
  // mode « originales » : les mises à jour à distance ne reprennent jamais ces images depuis le site
  m.images = IMAGES; if (IMAGES === 'originales') { m.exclus = ROCKSTAR.source; for (const rel of Object.keys(m.fichiers)) if (ROCKSTAR.test(rel)) delete m.fichiers[rel]; }
  fs.writeFileSync(path.join(OUT, 'assets', 'contenu-manifeste.json'), JSON.stringify(m));
  fs.writeFileSync(path.join(OUT, 'assets', 'contenu-regles.json'), JSON.stringify(r));
}
// volumes réellement livrés, par catégorie, pour l'écran « Contenu hors ligne » (mesurés sur app/www, pas sur le site)
{
  const T = { pages: 0, donnees: 0, photos: 0, appli: 0 };
  const tout = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tout(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of tout(OUT)) { const rel = path.relative(OUT, f).split(path.sep).join('/'), o = fs.statSync(f).size;
    T[/\.html$/.test(rel) ? 'pages' : /^data\/|\.json$/.test(rel) ? 'donnees' : /\.(webp|jpe?g|png|avif|gif|svg)$/i.test(rel) && !/^assets\/(icones?|logo)/.test(rel) ? 'photos' : 'appli'] += o; }
  fs.writeFileSync(path.join(OUT, 'assets', 'app-tailles.json'), JSON.stringify(T));
}
console.log(`app/www : ${n.html} pages, ${n.autres} fichiers, ${(n.octets / 1048576).toFixed(1)} Mo, ${n.liens} liens de dossier réécrits, ${n.barres} barres du bas, ${n.svgAllege || 0} icônes allégées, ${n.pieds || 0} pieds de page allégés`);
