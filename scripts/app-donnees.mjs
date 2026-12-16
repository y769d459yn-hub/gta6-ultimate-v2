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
  const vehicules = cat.vehicules.filter((v) => fs.existsSync(path.join(docs, 'vehicules', v.slug, 'index.html'))).map((v) => {
    const st = stats[v.slug], o = obs.get(v.slug) || {}, r = rep.get(v.slug);
    const im = v.img && fs.existsSync(path.join(docs, 'catalogue-mini', v.img)) ? v.img : null;
    return Object.fromEntries(Object.entries({
      s: v.slug, n: v.nom, f: v.fabricant, m: v.modele, c: v.classe, g: v.groupe, t: v.type,
      im, cr: im ? v.credit : undefined,
      st: st ? [st.vitesse, st.acceleration, st.maniabilite, st.tout_terrain].map((x) => num(x) ?? null) : undefined,
      px: num(o.immatriculation_affichee), trk: o.traceur, outil: o.outil_acces_signale,
      rep: r ? r.n : undefined, ok: r ? r.ok : undefined, focus: r ? r.focus : undefined,
      va: variantes.get(v.slug), pl: v.places, po: v.poids, tr: v.transmission, ra: v.rapports, ins: v.inspiration,
    }).filter(([, x]) => x !== undefined && x !== null && x !== ''));
  });
  // groupes dans l'ordre du catalogue, seulement s'ils contiennent des véhicules
  const groupes = cat.groupes.filter((g) => vehicules.some((v) => v.g === g.id)).map((g) => ({ id: g.id, n: g.nom }));
  // compteurs = ceux affichés par le site (page Mon espace), donc toujours cohérents avec lui
  const compte = fs.readFileSync(path.join(docs, 'compte', 'index.html'), 'utf8');
  const totaux = [...compte.matchAll(/\/\s*([\d\s ]+)</g)].map((m) => Number(m[1].replace(/\D/g, '')));
  const astuces = Number((compte.match(/data-total="(\d+)"/) || [])[1]);
  return {
    genere: new Date().toISOString(),
    totaux: { missions: totaux[0], objets: totaux[1], astuces, vehicules: vehicules.length, reperes: carte.features.length },
    groupes, vehicules,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const d = donneesAppli();
  const out = process.argv[2] || path.join(ROOT, 'app', 'www', 'assets', 'ui-donnees.json');
  fs.writeFileSync(out, JSON.stringify(d));
  const v = d.vehicules;
  console.log(`ui-donnees : ${v.length} véhicules (photo ${v.filter((x) => x.im).length}, stats ${v.filter((x) => x.st).length}, prix ${v.filter((x) => x.px).length}, repères ${v.filter((x) => x.rep).length}) · totaux ${JSON.stringify(d.totaux)}`);
}
