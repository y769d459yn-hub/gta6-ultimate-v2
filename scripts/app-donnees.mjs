// Données compactes de l'interface de l'appli (app/ui), tirées des MÊMES sources que le site :
// data/*.json (catalogue, statistiques, compléments) et le site construit (docs/ : carte, compteurs).
// Aucune saisie propre à l'appli. Le site n'est jamais modifié : sortie dans app/www/assets/ui-donnees.json.
// Les fiches détaillées restent lues dans les pages du site embarquées (toujours à jour, mises à jour à distance comprises).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), 'utf8'));
const existe = (...p) => fs.existsSync(path.join(ROOT, ...p));

export function donneesAppli(docs = path.join(ROOT, 'docs')) {
  const cat = lire('data', 'catalogue.json');
  const stats = existe('data', 'vehicules-stats-jeu.json') ? lire('data', 'vehicules-stats-jeu.json').vehicules || {} : {};
  const comp = existe('data', 'vehicules-complements.json') ? lire('data', 'vehicules-complements.json') : {};
  const obs = new Map((comp.correctifs || []).map((x) => [x.slug, x.observation_exemplaire || {}]));
  const variantes = new Map(); for (const v of comp.variantes_et_exemplaires || []) variantes.set(v.slug_parent, (variantes.get(v.slug_parent) || 0) + 1);
  // repères de la carte publiée (même fichier que la carte de l'appli)
  const carte = JSON.parse(fs.readFileSync(path.join(docs, 'data', 'carte.json'), 'utf8'));
  const rep = new Map();
  for (const f of carte.features) {
    const u = f.properties.url; if (!u || !u.startsWith('vehicules/')) continue;
    const s = u.split('/')[1], r = rep.get(s) || { n: 0, ok: 0, focus: f.properties.id };
    r.n++; if (f.properties.statut === 'confirme') { r.ok++; r.focus = f.properties.id; } rep.set(s, r);
  }
  const num = (v) => (Number.isFinite(v) ? v : undefined);
  // compléments relevés sur une base reconnue (app/donnees/vehicules-niadb.json) : seulement quand nos données n'ont pas la valeur
  const NI = existe('app', 'donnees', 'vehicules-niadb.json') ? lire('app', 'donnees', 'vehicules-niadb.json') : { vehicules: {} };
  const vehicules = cat.vehicules.filter((v) => fs.existsSync(path.join(docs, 'vehicules', v.slug, 'index.html'))).map((v) => {
    const st = stats[v.slug], o = obs.get(v.slug) || {}, r = rep.get(v.slug), ni = NI.vehicules[v.slug] || {};
    const im = v.img && fs.existsSync(path.join(docs, 'catalogue-mini', v.img)) ? v.img : null;
    return Object.fromEntries(Object.entries({
      s: v.slug, n: v.nom, f: v.fabricant, m: v.modele, c: v.classe, g: v.groupe, t: v.type,
      im, cr: im ? v.credit : undefined,
      st: st ? [st.vitesse, st.acceleration, st.maniabilite, st.tout_terrain].map((x) => num(x) ?? null) : ni.st,
      sts: !st && ni.st ? 1 : undefined,
      px: num(o.immatriculation_affichee) ?? ni.px, pxs: !num(o.immatriculation_affichee) && ni.px ? 1 : undefined, trk: o.traceur, outil: o.outil_acces_signale,
      rep: r ? r.n : undefined, ok: r ? r.ok : undefined, focus: r ? r.focus : undefined,
      va: variantes.get(v.slug), pl: v.places, po: v.poids, tr: v.transmission, ra: v.rapports, ins: v.inspiration,
    }).filter(([, x]) => x !== undefined && x !== null && x !== ''));
  });
  // fiches du site hors catalogue (véhicules uniques et repères du guide : data/vehicules.json, fiches spéciales) :
  // même page, même photo et même crédit que sur le site ; regroupées dans « Uniques et spéciaux »
  const guide = existe('data', 'vehicules.json') ? new Map(lire('data', 'vehicules.json').map((x) => [x.slug, x])) : new Map();
  const dansCat = new Set(vehicules.map((v) => v.s));
  const brut = (h) => h.replace(/<[^>]+>/g, '').replace(/&#39;|&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  for (const s of fs.readdirSync(path.join(docs, 'vehicules')).sort()) {
    const f = path.join(docs, 'vehicules', s, 'index.html');
    if (dansCat.has(s) || !fs.existsSync(f)) continue;
    const h = fs.readFileSync(f, 'utf8'); if (/http-equiv="refresh"|location\.replace\(/.test(h.slice(0, 3000))) continue; // redirection : pas une fiche
    const n = brut((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || ''); if (!n) continue;
    const src = (h.match(/<img class="veh-photo" src="\.\.\/\.\.\/([^"]+)"/) || [])[1];
    const cr = brut((h.match(/class="veh-credit">([\s\S]*?)<\/(?:p|span|figcaption)>/) || [])[1] || '').replace(/^Image\s*:\s*/, '');
    const g = guide.get(s), r = rep.get(s);
    vehicules.push(Object.fromEntries(Object.entries({
      s, n, c: (g && g.sous) || 'Spécial', g: 'speciaux', x: 1,
      ip: src && fs.existsSync(path.join(docs, src)) ? src : undefined, cr: src ? cr || undefined : undefined,
      rep: r ? r.n : undefined, ok: r ? r.ok : undefined, focus: r ? r.focus : undefined,
    }).filter(([, x]) => x !== undefined && x !== null && x !== '')));
  }
  // groupes dans l'ordre du catalogue, seulement s'ils contiennent des véhicules
  const groupes = cat.groupes.filter((g) => vehicules.some((v) => v.g === g.id)).map((g) => ({ id: g.id, n: g.nom }));
  if (vehicules.some((v) => v.g === 'speciaux')) groupes.push({ id: 'speciaux', n: 'Uniques et spéciaux' });

  // armes : data/armes.json (liste, boutiques, prix, versions uniques) + statistiques du menu des armes
  // (app/donnees/armes-stats.json, source citée dans le fichier ; affichées avec leur crédit)
  const A = existe('data', 'armes.json') ? lire('data', 'armes.json') : { armes: [] };
  const AS = existe('app', 'donnees', 'armes-stats.json') ? lire('app', 'donnees', 'armes-stats.json') : { armes: {} };
  const ids = new Set(carte.features.map((f) => f.properties.id));
  const lieu = (c) => (c && ids.has(c) ? c : undefined);
  const armes = A.armes.map((w) => Object.fromEntries(Object.entries({
    id: w.id, n: w.nom, fam: w.famille, ok: w.statut === 'confirme' ? 1 : undefined, cond: w.condition,
    st: AS.armes[w.id] ? AS.armes[w.id].st : undefined,
    px: (w.achat || []).length ? Math.min(...w.achat.map((x) => x.prix).filter(Number.isFinite)) : undefined,
    ach: (w.achat || []).map((x) => ({ b: x.boutique, p: x.prix, c: lieu(x.carte) })),
    un: (w.uniques_carte || []).map((x) => ({ n: x.nom, c: lieu(x.carte) })),
  }).filter(([, x]) => x !== undefined && x !== null && x !== '' && !(Array.isArray(x) && !x.length) && !(typeof x === 'number' && !Number.isFinite(x)))));
  const armesInfo = { familles: [...new Set(armes.map((w) => w.fam))], regles: A.regles || [], uniques: (A.autres_uniques || []).map((x) => ({ n: x.nom, c: lieu(x.carte) })), stats: AS.source || null };

  // missions : data/missions.json (ordre, chapitres, étapes) ; la fiche complète reste la page du site
  const M = existe('data', 'missions.json') ? lire('data', 'missions.json') : { chapitres: [], missions: [] };
  const missions = M.missions.filter((m) => fs.existsSync(path.join(docs, 'missions', m.id, 'index.html'))).map((m) => Object.fromEntries(Object.entries({
    id: m.id, k: m.num, ch: m.chapitre, n: m.nom, en: m.nomEn !== m.nom ? m.nomEn : undefined,
    fac: m.facultative ? 1 : undefined, man: m.manquable ? 1 : undefined, tache: m.tache ? 1 : undefined,
    pe: (m.perso || []).join(','), dn: m.donneur, rc: m.recompense, rs: m.resume, et: m.etapes, bl: m.bloque,
  }).filter(([, x]) => x !== undefined && x !== null && x !== '' && !(Array.isArray(x) && !x.length))));
  const chapitres = M.chapitres.map((c) => ({ id: c.id, n: c.titre, r: c.resume }));
  // compteurs = ceux affichés par le site (page Mon espace), donc toujours cohérents avec lui
  const compte = fs.readFileSync(path.join(docs, 'compte', 'index.html'), 'utf8');
  const totaux = [...compte.matchAll(/\/\s*([\d\s ]+)</g)].map((m) => Number(m[1].replace(/\D/g, '')));
  const astuces = Number((compte.match(/data-total="(\d+)"/) || [])[1]);
  return {
    genere: new Date().toISOString(),
    totaux: { missions: totaux[0], objets: totaux[1], astuces, vehicules: vehicules.length, reperes: carte.features.length },
    groupes, vehicules, armes, armesInfo, chapitres, missions, sourceVeh: NI.source || null,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const d = donneesAppli();
  const out = process.argv[2] || path.join(ROOT, 'app', 'www', 'assets', 'ui-donnees.json');
  fs.writeFileSync(out, JSON.stringify(d));
  const v = d.vehicules;
  console.log(`ui-donnees : ${d.armes.length} armes (stats ${d.armes.filter((x) => x.st).length}), ${d.missions.length} missions, ${v.length} véhicules (photo ${v.filter((x) => x.im).length}, stats ${v.filter((x) => x.st).length}, prix ${v.filter((x) => x.px).length}, repères ${v.filter((x) => x.rep).length}) · totaux ${JSON.stringify(d.totaux)}`);
}
