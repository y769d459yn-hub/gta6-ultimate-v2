// Contrôle du site construit (docs/) avant publication : liens internes, métadonnées SEO, plan du site, données structurées.
// Usage : node scripts/verifier.mjs  (code de sortie 1 si une erreur bloquante est trouvée)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { controlerSitemap, aujourdhuiParis } from './lastmod.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'site.json'), 'utf8'));
const BASE = site.url.replace(/\/$/, '') + '/';
const erreurs = [], alertes = [];
const err = (m) => erreurs.push(m), warn = (m) => alertes.push(m);
const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// toutes les pages HTML
const pages = new Map();
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const full = path.join(d, f.name);
    if (f.isDirectory()) walk(full);
    else if (f.name.endsWith('.html')) pages.set(path.relative(OUT, full).replace(/\\/g, '/').replace(/index\.html$/, ''), fs.readFileSync(full, 'utf8'));
  }
})(OUT);

// pages de redirection (fiches regroupées) : cible existante, page normale (pas de chaîne ni de boucle), canonique = cible, jamais de lien interne vers elles
const redirs = new Map();
for (const [p, h] of pages) {
  const m = h.match(/<meta http-equiv="refresh" content="0; url=([^"]+)">/); if (!m) continue;
  const cible = path.posix.normalize(path.posix.join(p, m[1])).replace(/^\.\//, '');
  redirs.set(p, cible);
  if (!pages.has(cible)) err(`redirection ${p} → ${cible} : cible introuvable`);
  else if (/http-equiv="refresh"/.test(pages.get(cible))) err(`redirection en chaîne ou en boucle : ${p} → ${cible}`);
  const can = (h.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
  if (can !== BASE + cible) err(`redirection ${p} : canonique ${can} au lieu de ${BASE + cible}`);
}
for (const p of redirs.keys()) pages.delete(p);

const titres = new Map(), descs = new Map();
for (const [p, h] of pages) {
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(h);
  // liens et ressources internes
  for (const m of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const a = m[1];
    if (/^(https?:|mailto:|#|data:|javascript:|\/)/.test(a)) continue;
    const rel = a.split('#')[0].split('?')[0]; if (!rel) continue;
    let t = path.normalize(path.join(OUT, path.dirname(p ? p + 'x' : 'x'), rel));
    if (rel.endsWith('/') || (fs.existsSync(t) && fs.statSync(t).isDirectory())) t = path.join(t, 'index.html');
    if (!fs.existsSync(t)) err(`lien cassé : ${p || '/'} → ${a}`);
  }
  // données structurées
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let j; try { j = JSON.parse(m[1]); } catch (e) { err(`JSON-LD invalide : ${p}`); continue; }
    const liste = j['@type'] === 'ItemList' ? j : j.mainEntity && j.mainEntity['@type'] === 'ItemList' ? j.mainEntity : null;
    for (const it of (liste && liste.itemListElement) || []) {
      const u = it.url || (it.item && (it.item.url || it.item['@id'])) || (typeof it.item === 'string' ? it.item : '');
      if (u && u.startsWith(BASE) && !pages.has(u.slice(BASE.length).split('#')[0])) err(`JSON-LD : élément de liste vers une page absente : ${p} → ${u}`);
    }
  }
  if (noindex || p === '404.html') continue;
  const t = decode((h.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const d = decode((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  const c = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (!t) err(`sans titre : ${p}`); else if (t.length > 70) warn(`titre long (${t.length}) : ${p}`);
  if (!d) err(`sans description : ${p}`); else if (d.length > 165) warn(`description longue (${d.length}) : ${p}`);
  if (c !== BASE + p) err(`canonical incorrecte : ${p} → ${c}`);
  if (h1 !== 1) err(`${h1} balises h1 : ${p}`);
  (titres.get(t) || titres.set(t, []).get(t)).push(p);
  if (d) (descs.get(d) || descs.set(d, []).get(d)).push(p);
}
for (const [t, l] of titres) if (l.length > 1) err(`titre en double « ${t} » : ${l.join(', ')}`);
for (const [d, l] of descs) if (l.length > 1) warn(`description en double : ${l.join(', ')}`);

// plan du site et robots.txt
const sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const u of urls) {
  const p = u.replace(BASE, '');
  if (!pages.has(p)) err(`sitemap → page absente : ${u}`);
  else if (/noindex/.test(pages.get(p).slice(0, 4000))) err(`sitemap → page noindex : ${u}`);
}
const indexables = [...pages].filter(([p, h]) => p !== '404.html' && !/<meta name="robots" content="[^"]*noindex/.test(h)).length;
if (urls.length !== indexables) err(`sitemap : ${urls.length} adresses pour ${indexables} pages indexables`);
// dates lastmod : concordance plan du site / état / pages, aucune date figée ni artificielle (scripts/lastmod.mjs)
{
  const lire = (f) => { try { return f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; } catch { return null; } };
  const etat = lire(path.join(OUT, 'lastmod-etat.json'));
  if (!etat) err('lastmod-etat.json absent du site construit');
  else {
    const jour = process.env.LASTMOD_AUJOURDHUI || aujourdhuiParis();
    const E = controlerSitemap({ sitemap: sm, base: BASE, etat, etats: [lire(process.env.LASTMOD_ETAT), lire(path.join(ROOT, 'data', 'lastmod.json'))], aujourdhui: jour,
      pagesHtml: (p) => { const f = path.join(OUT, p, 'index.html'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; } });
    E.slice(0, 20).forEach(err); if (E.length > 20) err(`lastmod : ${E.length - 20} autres erreurs`);
  }
}
const robots = fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${BASE}sitemap.xml`)) err('robots.txt : ligne Sitemap absente');
if (/Disallow: \/\s*$/m.test(robots)) err('robots.txt bloque tout le site');

// fiabilité : « confirmé » exige au moins deux sources (méthode du site), et seulement des statuts connus
const lire = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const statuts = Object.keys(site.statuts);
// sources indépendantes : ni agrégateur, ni source faible (data/sources.json → fiabilite ; data/site.json → sourcesNonIndependantes)
const SRCJ = lire('sources.json'), NONIND = site.sourcesNonIndependantes || {};
const indIds = (ids = []) => [...new Set(ids)].filter((id) => SRCJ[id] && !SRCJ[id].fiabilite);
const indNoms = (n = []) => [...new Set(n)].filter((x) => !NONIND[x]);
for (const a of lire('astuces.json')) {
  if (!statuts.includes(a.statut)) err(`astuce ${a.slug} : statut inconnu « ${a.statut} »`);
  if (a.statut === 'confirme' && indIds(a.sources).length < 2 && !(a.sources || []).some((id) => SRCJ[id] && SRCJ[id].official)) err(`astuce ${a.slug} : « confirmé » sans deux sources indépendantes (ni officielle)`);
  if (a.statut === 'teste' && !(a.preuve && a.preuve.date && a.preuve.plateforme && a.preuve.lien)) err(`astuce ${a.slug} : « testé en jeu » sans preuve (date, plateforme, lien)`);
  if (a.verifie && !/^\d{4}-\d{2}-\d{2}$/.test(a.verifie)) err(`astuce ${a.slug} : date de vérification invalide`);
}
// fiches de missions : objectif et aide obligatoires ; liens de déblocage valides ; pas de « 100 % » repris sans texte explicite
{
  const MG = lire('missions-guide.json').missions, MIDS = new Set(lire('missions.json').missions.map((m) => m.id));
  for (const [id, g] of Object.entries(MG)) {
    if (!MIDS.has(id)) err(`fiche mission ${id} : mission inconnue`);
    if (!g.objectif || !(g.erreurs || []).length) err(`fiche mission ${id} : objectif ou aide manquants`);
    if (g.apres && !MIDS.has(g.apres)) err(`fiche mission ${id} : mission de déblocage inconnue « ${g.apres} »`);
    if (g.cent !== undefined && typeof g.cent !== 'string') err(`fiche mission ${id} : « 100 % » doit être un texte tiré du guide`);
  }
}
// codes contradictoires (coffres, triche) : jamais de conseil qui laisse croire qu'un des codes marche à coup sûr
// codes contradictoires (coffres) : jamais un seul des deux codes sans l'autre à proximité, ni « mieux corroboré » (anciennes erreurs de l'admin du 28/11)
// Codes de coffre contradictoires : une valeur citée près du lieu doit toujours être accompagnée de l'autre.
// Paires encore ouvertes (aucune au 23/12) : ajouter [code, autre, /lieu/i] dès qu'une nouvelle contradiction est relevée.
const PAIRES_CONTRADICTOIRES = [];
function contradictionsNonSignalees(txt, paires) {
  const out = [];
  for (const [x, y, lieu] of paires) for (const [c, autre] of [[x, y], [y, x]]) for (const m of txt.matchAll(new RegExp(`\\b${c}\\b`, 'g'))) {
    const zone = txt.slice(Math.max(0, m.index - 300), m.index + 300);
    if (lieu.test(zone) && !zone.includes(autre)) out.push(`code ${c} cité sans le code contradictoire ${autre}`);
  }
  return out;
}
// Contradictions tranchées (data/carte-ogm-retouches.json → codes_tranches) : non-régression.
const TRANCHES = lire('carte-ogm-retouches.json').codes_tranches.liste;
const QUALIF_ECARTE = /isol|n'apparaît que|n&#39;apparaît que|reprise? par aucune|indique \d{4}, une valeur|GTA Wiki indique/i;
function tranchesNonRespectes(txt, tranches) {
  const out = [];
  for (const t of tranches) for (const m of txt.matchAll(new RegExp(`\\b${t.ecarte}\\b`, 'g'))) {
    const zone = txt.slice(Math.max(0, m.index - 300), m.index + 300);
    if (new RegExp(t.lieu, 'i').test(zone) && !(zone.includes(t.retenu) && QUALIF_ECARTE.test(zone))) out.push(`${t.lieu} : la valeur écartée ${t.ecarte} est citée sans la valeur retenue ${t.retenu} ni la mention qu'elle est isolée`);
  }
  return out;
}
// Auto-test du garde-fou : une contradiction nouvelle doit toujours être détectée, une contradiction signalée jamais.
{
  const P = [['1234', '1243', /Coffre test/i]];
  if (contradictionsNonSignalees('Coffre test : code 1234.', P).length !== 1) err('garde-fou des contradictions inopérant : une contradiction non signalée n\'est pas détectée');
  if (contradictionsNonSignalees('Coffre test : 1234 ou 1243 selon les sources.', P).length !== 0) err('garde-fou des contradictions : faux positif sur une contradiction signalée');
  const T = [{ lieu: 'Coffre test', retenu: '1234', ecarte: '1243' }];
  if (tranchesNonRespectes('Coffre test : code 1243.', T).length !== 1) err('non-régression des codes tranchés inopérante');
  if (tranchesNonRespectes('Coffre test : 1234 ; le 1243 est isolé.', T).length !== 0) err('non-régression des codes tranchés : faux positif');
}
for (const t of TRANCHES) {
  if (!(t.preuves || []).some((x) => x.lu && /^https:/.test(x.url))) err(`code tranché ${t.lieu} : aucune preuve lue avec URL`);
  const items = lire('dossiers.json').dossiers.flatMap((d) => d.sections.flatMap((s) => s.items || [])).filter((i) => new RegExp(t.lieu, 'i').test(i.t || '') && i.code);
  if (!items.length || items.some((i) => i.code !== t.retenu)) err(`code tranché ${t.lieu} : le dossier ne donne pas ${t.retenu}`);
  const rt = lire('carte-ogm-retouches.json').retouches[t.repere];
  if (!rt || !String(rt.d).includes(t.retenu) || String(rt.d).includes(t.ecarte)) err(`code tranché ${t.lieu} : le repère ${t.repere} ne donne pas ${t.retenu} seul`);
}
for (const [p, html] of pages) {
  const txt = html.replace(/<[^>]+>/g, ' ');
  if (/mieux corrobor|est désormais le mieux/i.test(txt)) err(`${p} : code de coffre présenté comme le « mieux corroboré » alors que les sources se contredisent`);
  for (const m of contradictionsNonSignalees(txt, PAIRES_CONTRADICTOIRES)) err(`${p} : ${m}`);
  for (const m of tranchesNonRespectes(txt, TRANCHES)) err(`${p} : ${m}`);
}
for (const f of ['dossiers.json', 'codes.json', 'astuces.json']) if (/essaie les deux|essaie-le si|confirm[ée]s par plusieurs guides/i.test(JSON.stringify(lire(f)))) err(`${f} : code contradictoire présenté comme sûr (« essaie les deux » ou « confirmés par plusieurs guides »)`);
// encyclopédie : chaque affirmation « Ce qu'on sait » a au moins une référence ; une citation pour chaque source relue
for (const e of lire('encyclopedie.json')) {
  if (!Array.isArray(e.refs) || e.refs.length !== e.sait.length) { err(`encyclopédie ${e.slug} : références absentes ou non alignées sur « Ce qu'on sait »`); continue; }
  e.refs.forEach((r, i) => {
    if (!r.length) err(`encyclopédie ${e.slug} : affirmation ${i + 1} sans source`);
    for (const x of r) {
      if (!SRCJ[x.s]) err(`encyclopédie ${e.slug} : source inconnue « ${x.s} »`);
      if (!['oui', 'partiel', 'non'].includes(x.v)) err(`encyclopédie ${e.slug} : niveau de vérification inconnu « ${x.v} »`);
      if (x.v !== 'non' && !x.q) err(`encyclopédie ${e.slug} : source relue sans citation (affirmation ${i + 1})`);
    }
  });
  if (e.statut === 'confirme' && !e.refs.flat().some((x) => x.v === 'oui' && SRCJ[x.s] && !SRCJ[x.s].fiabilite)) err(`encyclopédie ${e.slug} : « confirmé » sans aucune affirmation relue dans une source indépendante`);
}
for (const c of lire('codes.json').codes) {
  if (c.confirme && indNoms(c.sources).length < 2) err(`code ${c.id} : « confirmé » sans deux sources indépendantes`);
  if (c.confirme && c.contradiction) err(`code ${c.id} : « confirmé » alors qu'une contradiction est notée`);
  if (c.contradiction && /essaie les deux/i.test(c.contradiction)) err(`code ${c.id} : une combinaison contradictoire ne doit pas être présentée comme sûre de fonctionner`);
  if (c.variantes && (c.variantes.length < 2 || c.confirme)) err(`code ${c.id} : variantes mal décrites (au moins deux, jamais « confirmé »)`);
}
for (const x of lire('vehicules.json')) {
  if (x.dispo === 'confirme' && indIds(x.sources).length < 2) err(`véhicule ${x.slug} : emplacement « confirmé » sans deux sources indépendantes`);
  if (x.dispo === 'teste' && !(x.preuve && x.preuve.date && x.preuve.plateforme && x.preuve.lien)) err(`véhicule ${x.slug} : « testé en jeu » sans preuve (date, plateforme, lien)`);
}
// glitchs : jamais publiés sans source lue ; « fonctionnel » exige une version et une preuve ; « bien documenté » exige deux sources lues indépendantes
{
  const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'glitchs.json'), 'utf8')).glitchs;
  const ST = ['fonctionnel', 'documente', 'a-reverifier', 'non-confirme', 'corrige', 'faux'];
  const slugs = new Set();
  for (const g of G) {
    if (slugs.has(g.slug)) err(`glitch en double : ${g.slug}`); slugs.add(g.slug);
    if (!ST.includes(g.statut)) err(`glitch ${g.slug} : statut inconnu`);
    const lus = (g.sources || []).filter((x) => x.lu);
    const pub = g.publie && lus.length;
    if (g.publie && !lus.length && pages.has(`glitchs/${g.slug}/`)) err(`glitch ${g.slug} : publié sans aucune source lue`);
    // page d'attente (glitch retiré par précaution, 23/12) : seulement non indexée, sans étapes ni sources affichées
    const attente = g.pageAttente && !g.publie && pages.has(`glitchs/${g.slug}/`);
    if (attente) { const h = pages.get(`glitchs/${g.slug}/`); if (!/<meta name="robots" content="noindex/.test(h)) err(`glitch ${g.slug} : page d'attente indexable`); if (/gl-steps|class="gl-cite"|Étape 1/.test(h)) err(`glitch ${g.slug} : page d'attente avec les étapes ou les sources`); }
    if (!attente && !g.publie && pages.has(`glitchs/${g.slug}/`) && !redirs.has(`glitchs/${g.slug}/`)) err(`glitch ${g.slug} : brouillon mis en ligne`);
    if (!attente && pages.has(`glitchs/${g.slug}/`) && !redirs.has(`glitchs/${g.slug}/`) && g.statut !== 'fonctionnel') err(`glitch ${g.slug} : page publique alors que le statut n'est pas « fonctionnel » (politique du 13/12)`);
    if (pub && g.statut === 'fonctionnel' && !pages.has(`glitchs/${g.slug}/`)) warn(`glitch ${g.slug} : fonctionnel mais non publié (version du jeu plus récente : à revérifier)`);
    if (g.statut === 'fonctionnel' && !(g.version && g.preuve)) err(`glitch ${g.slug} : « fonctionnel » sans version ni preuve`);
    if (g.statut === 'documente' && new Set(lus.map((x) => new URL(x.url).hostname.replace(/^www\./, ''))).size < 2) err(`glitch ${g.slug} : « bien documenté » sans deux sources lues indépendantes`);
    if (pub && !(g.etapes || []).length) err(`glitch ${g.slug} : publié sans tutoriel`);
    for (const v of g.videos || []) if (v.verifie && !v.lu) warn(`glitch ${g.slug} : vidéo marquée vérifiée sans avoir été visionnée`);
  }
  if (!pages.has('glitchs/')) err('page glitchs/ absente');
}
// carte : configuration des catégories et données publiées
{
  const C = JSON.parse(fs.readFileSync(path.join(OUT, 'data', 'carte.json'), 'utf8'));
  const cats = Object.fromEntries(C.categories.map((c) => [c.id, c]));
  if (C.categories.length !== site.categories.carte.length) err('carte : nombre de catégories publiées différent de la configuration');
  const ids = new Set(), nScVu = {};
  for (const f of C.features) {
    const p = f.properties; if (ids.has(p.id)) err(`carte : repère en double ${p.id}`); ids.add(p.id);
    if (!cats[p.cat]) err(`carte : ${p.id} dans une catégorie inconnue « ${p.cat} »`);
    for (const t of p.tg || []) if (!cats[t]) err(`carte : ${p.id} étiqueté dans une catégorie inconnue « ${t} »`);
    for (const s of p.sc || []) { const k = s.includes(':') ? s : p.cat + ':' + s; nScVu[k] = 1; const [c, id] = k.split(':'); if (!cats[c] || !cats[c].sous.some((x) => x.id === id)) err(`carte : ${p.id} dans une sous-catégorie absente ${k}`); }
    if (p.statut === 'teste' && !p.preuve && !/^v-/.test(p.id)) warn(`carte : ${p.id} « vérifié en jeu » sans preuve détaillée`);
  }
  for (const c of C.categories) for (const s of c.sous) if (!nScVu[c.id + ':' + s.id]) err(`carte : sous-catégorie vide publiée ${c.id}:${s.id}`);
  for (const pop of (C.options || {}).populaires || []) {
    if (!cats[pop.cat]) { err(`carte : recherche populaire ${pop.id} vers une catégorie absente`); continue; }
    for (const s of pop.sc || []) if (!cats[pop.cat].sous.some((x) => x.id === s)) err(`carte : recherche populaire ${pop.id} vers une sous-catégorie sans données (${s})`);
    if (pop.page && !pages.has(pop.page)) err(`carte : recherche populaire ${pop.id} vers une page absente ${pop.page}`);
  }
  const html = pages.get('carte/') || '';
  if (!/Que recherches-tu dans GTA 6/.test(html)) err('carte : barre de recherche absente');
}
if ([...pages.values()].some((h) => /Consultées le \d/.test(h))) err('date de consultation des sources affichée sans être réelle');
if (!fs.existsSync(path.join(OUT, 'llms.txt'))) err('llms.txt absent');

// photos de véhicules : empreintes à jour (tools/controle_photos.py), aucun doublon entre véhicules différents,
// aucune photo de variante manquante, aucun véhicule unique illustré par la photo du modèle standard
{
  const lire = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
  const fE = path.join(ROOT, 'data', 'photos-empreintes.json');
  if (fs.existsSync(fE)) {
    const { photos: E, seuils: S } = lire('photos-empreintes.json');
    const PV = fs.existsSync(path.join(ROOT, 'data', 'photos-variantes.json')) ? lire('photos-variantes.json') : { reperes: {} };
    const valides = new Set(lire('photos-partages-valides.json').paires.map((p) => [...p.ids].sort().join('|')));
    const u = new Map(), repr = new Set();
    const add = (f, s) => { if (fs.existsSync(path.join(ROOT, 'src', f))) (u.get(f) || u.set(f, new Set()).get(f)).add(s); };
    for (const v of lire('catalogue.json').vehicules) { if (v.img) add('catalogue/' + v.img, v.slug); if (v.visuel) repr.add(v.slug); }
    for (const [s, p] of Object.entries(lire('photos.json'))) if (p && p.fichier) add('photos/' + p.fichier, s);
    for (const [id, x] of Object.entries(PV.reperes)) {
      const f = x.includes('/') ? x : `variantes/${x}.webp`;
      if (!fs.existsSync(path.join(ROOT, 'src', f))) err(`photo de variante absente pour le repère ${id} : ${f}`);
      else if (!x.includes('/')) add(f, 'variante:' + x);
    }
    for (const [f, ids] of u) {
      const h = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'src', f))).digest('hex');
      if (!E[f] || E[f].sha1 !== h) err(`photo véhicule sans empreinte à jour : ${f} (lancer python3 tools/controle_photos.py)`);
      else E[f].ids = [...ids];
    }
    const bits = (a, b) => { let n = 0, x = BigInt('0x' + a) ^ BigInt('0x' + b); while (x) { n += Number(x & 1n); x >>= 1n; } return n; };
    const ecart = (a, b) => { const A = Buffer.from(a, 'hex'), B = Buffer.from(b, 'hex'); let t = 0; for (let i = 0; i < A.length; i++) t += Math.abs(A[i] - B[i]); return t / A.length; };
    const ok = (x, y) => x === y || repr.has(x) || repr.has(y) || valides.has([x, y].sort().join('|'));
    const fs_ = [...u.keys()].filter((f) => E[f] && E[f].ids);
    for (const f of fs_) { const ids = E[f].ids; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (!ok(ids[i], ids[j]) && !ids[i].startsWith('variante:') && !ids[j].startsWith('variante:')) err(`même photo pour deux véhicules différents : ${ids[i]} / ${ids[j]} (${f})`); }
    for (let i = 0; i < fs_.length; i++) for (let j = i + 1; j < fs_.length; j++) {
      const A = E[fs_[i]], B = E[fs_[j]];
      if (A.sha1 !== B.sha1 && !(bits(A.ph, B.ph) <= S.ph && bits(A.dh, B.dh) <= S.dh && ecart(A.c, B.c) <= S.c)) continue;
      for (const x of A.ids) for (const y of B.ids) if (!ok(x, y)) err(`photo en double entre véhicules différents : ${x} (${fs_[i]}) / ${y} (${fs_[j]})`);
    }
  }
  const fC = path.join(OUT, 'data', 'carte.json');
  if (fs.existsSync(fC)) for (const f of JSON.parse(fs.readFileSync(fC, 'utf8')).features) {
    const p = f.properties;
    if (p.cat === 'vehicules' && p.id.startsWith('o-standout') && p.img && p.imgT === 'modele') err(`véhicule unique illustré par la photo du modèle standard : ${p.id} (${p.nom})`);
  }
}

// fiches véhicules : aucun poids ni nombre de rapports affiché (corps, méta-description, Open Graph, données structurées) s'il n'est pas
// vérifié dans data/catalogue-correctifs.json (valeurs du relevé du 22/11 = GTA V/Online, masquées depuis le 11/12 ; fuite par la description SEO corrigée le 23/12)
{
  const fK = path.join(ROOT, 'data', 'catalogue-correctifs.json');
  const OKV = fs.existsSync(fK) ? JSON.parse(fs.readFileSync(fK, 'utf8')).vehicules || {} : {};
  const nb = (s) => String(s || '').replace(/[^\d]/g, '');
  const GEL_VEH_V = fs.existsSync(path.join(ROOT, 'data', 'seo-gel-vehicules.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'seo-gel-vehicules.json'), 'utf8')).fiches : {};
  const dV = path.join(OUT, 'vehicules');
  if (fs.existsSync(dV)) for (const slug of fs.readdirSync(dV)) {
    const f = path.join(dV, slug, 'index.html'); if (!fs.existsSync(f)) continue;
    const ok = OKV[slug] || {};
    const t = fs.readFileSync(f, 'utf8').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#?\w+;/g, ' ');
    const html = fs.readFileSync(f, 'utf8');
    const meta = [...html.matchAll(/<meta[^>]+content="([^"]*)"/g)].map((m) => m[1]).join(' ');
    // 23/12 : méta-descriptions figées par le gel SEO (data/seo-gel-vehicules.json) tolérées jusqu'à la fin du gel ; le corps de page reste contrôlé
    const gelDesc = (GEL_VEH_V[slug] || {}).desc || '';
    for (const src of [t, meta.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').split(gelDesc).join(' ')]) {
      for (const m of src.matchAll(/(\d{1,2}(?:[\s\u00a0\u202f]\d{3})+|\d{3,5})\s?kg\b/g)) if (!ok.poids || nb(ok.poids) !== nb(m[1])) err(`poids non vérifié affiché sur vehicules/${slug}/ : ${m[0]}`);
      for (const m of src.matchAll(/\b(\d{1,2}) rapports\b/g)) if (!ok.rapports || nb(ok.rapports) !== m[1]) err(`nombre de rapports non vérifié affiché sur vehicules/${slug}/ : ${m[0]}`);
    }
  }
}

console.log(`${pages.size} pages · ${urls.length} dans le plan du site · ${erreurs.length} erreur(s) · ${alertes.length} alerte(s)`);
for (const a of alertes.slice(0, 20)) console.log('  alerte :', a);
for (const e of erreurs.slice(0, 50)) console.log('  ERREUR :', e);
process.exit(erreurs.length ? 1 : 0);
