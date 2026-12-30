// Dates lastmod du plan du site : date de la dernière modification SIGNIFICATIVE de chaque page.
// Significative = l'un de ces éléments a changé :
//   - le texte visible du contenu principal (<main>), texte alternatif des images compris ;
//   - les liens éditoriaux du contenu principal (cible et texte), blocs « related » / « Pour aller plus loin » compris ;
//   - les données structurées (JSON-LD), comparées après normalisation.
// Ne comptent pas : le balisage seul (classes, icônes, mise en page), le menu et le fil d'Ariane (<nav> hors « related »),
// l'en-tête et le pied de page communs.
//
// État des dates :
//   - data/lastmod.json : référence du dépôt, reconstituée depuis l'historique Git (tools/lastmod-reconstituer.mjs) ;
//   - lastmod-etat.json : état publié avec le site ; la publication le relit en ligne avant chaque construction
//     (variable LASTMOD_ETAT), ce qui conserve les dates d'une publication à l'autre, y compris pour le contenu
//     de l'administration qui ne passe pas par Git.
// Règle : empreinte identique à un état connu -> date conservée ; page nouvelle ou modifiée -> date du jour (Paris) ;
// date inconnue (d: null) -> lastmod omis plutôt qu'inventé.
import crypto from 'node:crypto';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', '#39': "'" };
const decoder = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (m, e) => {
  if (e[0] === '#') { const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENT[e.toLowerCase()] ?? m;
});

export function donneesStructurees(html) {
  return [...String(html).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
    try { return JSON.stringify(JSON.parse(m[1])); } catch { return m[1].replace(/\s+/g, ' ').trim(); }
  }).join('\n');
}

export function texteSignificatif(html) {
  let m = (String(html).match(/<main[\s\S]*<\/main>/) || [String(html)])[0];
  m = m.replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<nav\b(?![^>]*class="[^"]*\brelated\b)[\s\S]*?<\/nav>/g, ' ')
    .replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/g, ' [img $1] ')
    .replace(/<a\b[^>]*?\bhref="([^"]*)"[^>]*>/g, ' [lien $1] ')
    .replace(/<[^>]+>/g, ' ');
  return decoder(m).replace(/\s+/g, ' ').trim();
}

export const contenuSignificatif = (html) => texteSignificatif(html) + '\n' + donneesStructurees(html);

export const hacher = (contenu) => crypto.createHash('sha1').update(contenu).digest('hex').slice(0, 16);
export const empreinte = (html) => hacher(contenuSignificatif(html));

export const aujourdhuiParis = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

const DATE = /^\d{4}-\d{2}-\d{2}$/;

// pages : [{ p, h }] ; etats : objets { [p]: { h, d } } par ordre de priorité (état publié, puis référence du dépôt)
export function calculerDates(pages, etats, aujourdhui) {
  const sortie = {}; const stats = { conservees: 0, modifiees: [], nouvelles: [], sansDate: [] };
  for (const { p, h } of pages) {
    const connus = etats.map((e) => e && e[p]).filter(Boolean);
    const meme = connus.filter((e) => e.h === h);
    if (meme.length) {
      const dates = meme.map((e) => e.d).filter((d) => DATE.test(d || '') && d <= aujourdhui).sort();
      const d = dates[0] || null; // la plus ancienne date connue pour ce même contenu
      sortie[p] = { h, d };
      if (d) stats.conservees++; else stats.sansDate.push(p);
    } else {
      sortie[p] = { h, d: aujourdhui };
      (connus.length ? stats.modifiees : stats.nouvelles).push(p);
    }
  }
  return { etat: sortie, stats };
}

// Contrôle du plan du site construit (scripts/verifier.mjs et scripts/test-lastmod.mjs) : renvoie la liste des erreurs.
// - chaque lastmod est une date valide, jamais dans le futur ni avant la création du site ;
// - le plan du site, l'état publié (lastmod-etat.json) et les pages réellement écrites concordent ;
// - une page dont le contenu significatif n'a pas changé garde la date connue (aucune date artificielle) ;
// - une page nouvelle ou modifiée porte la date du jour de publication (aucune date figée).
export const PREMIER_JOUR = '2026-11-22';
export function controlerSitemap({ sitemap, base, pagesHtml, etat, etats, aujourdhui }) {
  const E = []; const vus = new Set();
  for (const m of sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?/g)) {
    const p = m[1].replace(base, ''); const d = m[2]; vus.add(p);
    if (d !== undefined && (!DATE.test(d) || d < PREMIER_JOUR || d > aujourdhui)) { E.push(`lastmod invalide pour /${p} : ${d}`); continue; }
    const e = etat[p]; if (!e) { E.push(`lastmod : /${p} absent de lastmod-etat.json`); continue; }
    if ((e.d || undefined) !== d) E.push(`lastmod : /${p} porte ${d || '(aucune)'} dans le plan du site, ${e.d || '(aucune)'} dans l'état`);
    const html = pagesHtml(p); if (html == null) continue;
    const h = empreinte(html);
    if (h !== e.h) { E.push(`lastmod : empreinte de /${p} différente de la page écrite`); continue; }
    const meme = etats.map((x) => x && x[p]).filter((x) => x && x.h === h);
    const attendue = meme.length ? (meme.map((x) => x.d).filter((x) => DATE.test(x || '') && x <= aujourdhui).sort()[0]) : aujourdhui;
    if ((attendue || undefined) !== d) E.push(`lastmod : /${p} daté ${d || '(aucune)'} au lieu de ${attendue || '(aucune)'} (${meme.length ? 'contenu inchangé' : 'contenu nouveau ou modifié'})`);
  }
  for (const p of Object.keys(etat)) if (!vus.has(p)) E.push(`lastmod-etat.json : /${p} absent du plan du site`);
  return E;
}
