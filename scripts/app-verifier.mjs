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
// version 1.0.0 des stores : SANS publicité NI achat intégré NI mode testeur caché (règles Apple 2.3.1, 5.1.2 ; Google Play Data safety)
// Réintégration : app/MONETISATION.md § « Réintégrer la monétisation »
{
  const lireA = (f) => { try { return fs.readFileSync(path.join(ROOT, 'app', f), 'utf8'); } catch (e) { return ''; } };
  const natifJs = fs.readFileSync(path.join(WWW, 'assets', 'natif.js'), 'utf8');
  if (fs.existsSync(path.join(WWW, 'assets', 'natif-admob.js'))) err.push('assets/natif-admob.js présent : la version des stores ne doit contenir aucune publicité');
  if (/AdMob|natif\.testeur|Plugins\.Achats|ca-app-pub-/.test(natifJs)) err.push('assets/natif.js : code de publicité, d\'achat ou mode testeur présent');
  const interdits = [
    ['package.json', /@capacitor-community\/admob/], ['package-lock.json', /@capacitor-community\/admob|webview-native-ui/],
    ['android/app/build.gradle', /billingclient/], ['android/app/capacitor.build.gradle', /admob/i], ['android/capacitor.settings.gradle', /admob/i],
    ['android/app/src/main/AndroidManifest.xml', /gms\.ads|AD_ID|BILLING/], ['android/app/src/main/res/values/strings.xml', /ca-app-pub-/],
    ['ios/App/App/Info.plist', /GADApplicationIdentifier|SKAdNetwork|NSUserTrackingUsageDescription/],
    ['ios/App/CapApp-SPM/Package.swift', /Admob/i], ['ios/App/App.xcodeproj/project.pbxproj', /AchatsPlugin|StoreKit/],
  ];
  for (const [f, re] of interdits) if (re.test(lireA(f))) err.push(`app/${f} : module de publicité ou d'achat encore présent`);
  if (/<true\/>/.test((lireA('ios/App/App/PrivacyInfo.xcprivacy').match(/<key>NSPrivacyTracking<\/key>\s*<[a-z]+\/>/) || [''])[0])) err.push('PrivacyInfo.xcprivacy : pistage déclaré');
  // versions alignées
  const v = JSON.parse(lireA('package.json')).version;
  const vA = (lireA('android/app/build.gradle').match(/versionName "([^"]+)"/) || [])[1];
  const vI = [...lireA('ios/App/App.xcodeproj/project.pbxproj').matchAll(/MARKETING_VERSION = ([^;]+);/g)].map((m) => m[1]);
  if (vA !== v || !vI.length || vI.some((x) => x !== v)) err.push(`versions non alignées : package ${v}, Android ${vA}, iOS ${vI.join('/')}`);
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
if (fs.existsSync(path.join(WWW, 'assets', 'admin-donnees.json'))) err.push('assets/admin-donnees.json : registre interne embarqué');
console.log(`${pages} pages, ${refs} références locales, ${mo.toFixed(1)} Mo`);
uniq(warn).slice(0, 20).forEach((w) => console.log('⚠', w));
uniq(err).slice(0, 40).forEach((e) => console.log('✗', e));
console.log(`${uniq(err).length} erreur(s), ${uniq(warn).length} alerte(s)`);
// limite interne : 220 Mio de contenu brut (décision du propriétaire, 31/12/2026). Contraintes vérifiées le 31/12 :
// Google Play limite le module de base d'un AAB à 500 Mo en taille de téléchargement compressée (l'ancienne référence à 150 Mo
// était obsolète) ; l'App Store demande une confirmation pour télécharger plus de 200 Mo en données mobiles (taille compressée),
// le contenu brut de l'appli (pages, images WebP déjà compressées) n'y entre qu'une fois compressé. 220 Mio laisse donc une marge
// sur les deux stores ; la taille réelle de téléchargement Android est mesurée par la CI (bundletool get-size total).
const LIMITE_MIO = 220;
if (mo > LIMITE_MIO) { console.log(`✗ appli trop lourde : ${mo.toFixed(1)} Mio pour une limite interne de ${LIMITE_MIO} Mio`); process.exit(1); }
console.log(`marge sous la limite interne : ${(LIMITE_MIO - mo).toFixed(1)} Mio sur ${LIMITE_MIO}`);
process.exit(err.length ? 1 : 0);
