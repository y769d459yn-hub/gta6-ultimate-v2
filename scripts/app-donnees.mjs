// Données compactes de l'interface de l'appli (app/ui), tirées des MÊMES sources que le site :
// data/*.json (catalogue, statistiques, compléments) et le site construit (docs/ : carte, compteurs).
// Aucune saisie propre à l'appli. Le site n'est jamais modifié : sortie dans app/www/data/ui-donnees.json.
// Les fiches détaillées restent lues dans les pages du site embarquées (toujours à jour, mises à jour à distance comprises).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), 'utf8'));
const existe = (...p) => fs.existsSync(path.join(ROOT, ...p));

export function donneesAppli(docs = path.join(ROOT, 'docs')) {
  const cat = lire('data', 'catalogue.json');
  // corrections sourcées (data/catalogue-correctifs.json) appliquées comme sur le site : constructeur GTA VI, places, transmission masquée…
  if (existe('data', 'catalogue-correctifs.json')) for (const [slug, champs] of Object.entries(lire('data', 'catalogue-correctifs.json').vehicules || {})) {
    for (const cible of [cat.vehicules.find((x) => x.slug === slug), (cat.fiches || {})[slug]]) if (cible) Object.assign(cible, champs);
  }
  const stats = existe('data', 'vehicules-stats-jeu.json') ? lire('data', 'vehicules-stats-jeu.json').vehicules || {} : {};
  const comp = existe('data', 'vehicules-complements.json') ? lire('data', 'vehicules-complements.json') : {};
  // mêmes règles que le site : poids et rapports affichés seulement s'ils sont vérifiés (data/catalogue-correctifs.json, accord du 11/12), transmission corrigée ou masquée (null)
  const corr = existe('data', 'catalogue-correctifs.json') ? lire('data', 'catalogue-correctifs.json').vehicules || {} : {};
  const tech = (v, k) => { const c = corr[v.slug] || {}; return k in c ? c[k] ?? undefined : k === 'transmission' ? v[k] : undefined; };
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
  // second repli : relevés GTABase (app/donnees/vehicules-gtabase.json), seulement si ni nos données ni NiaDB n'ont la valeur ; source gardée en interne
  const GB = existe('app', 'donnees', 'vehicules-gtabase.json') ? lire('app', 'donnees', 'vehicules-gtabase.json') : { vehicules: {} };
  const vehicules = cat.vehicules.filter((v) => fs.existsSync(path.join(docs, 'vehicules', v.slug, 'index.html'))).map((v) => {
    const st = stats[v.slug], o = obs.get(v.slug) || {}, r = rep.get(v.slug), ni = NI.vehicules[v.slug] || {}, gb = GB.vehicules[v.slug] || {};
    // photo du catalogue (même image et même crédit que la fiche du site) ; vignette si elle existe, sinon l'image du catalogue
    const im = v.img && fs.existsSync(path.join(docs, 'catalogue', v.img)) ? v.img : null;
    const nm = im && !fs.existsSync(path.join(docs, 'catalogue-mini', v.img)) ? 1 : undefined;
    return Object.fromEntries(Object.entries({
      s: v.slug, n: v.nom, f: v.fabricant, m: v.modele, c: v.classe, g: v.groupe, t: v.type,
      im, nm, cr: im ? v.credit : undefined, vr: im && v.visuel ? 1 : undefined, // vr : visuel représentatif (ancien GTA), affiché comme tel
      st: st ? [st.vitesse, st.acceleration, st.maniabilite, st.tout_terrain, ...(num(st.solidite) != null ? [st.solidite] : [])].map((x) => num(x) ?? null) : undefined, // mêmes statistiques que le site (sources recoupées) : plus de repli NiaDB/GTABase propre à l'appli
      px: num(o.immatriculation_affichee) ?? ni.px ?? gb.px, pxs: !num(o.immatriculation_affichee) && ni.px ? 1 : undefined,
      sg: (num(o.immatriculation_affichee) == null && ni.px == null && gb.px) ? 1 : undefined, trk: o.traceur, outil: o.outil_acces_signale,
      rep: r ? r.n : undefined, ok: r ? r.ok : undefined, focus: r ? r.focus : undefined,
      va: variantes.get(v.slug), pl: v.places, po: tech(v, 'poids'), tr: tech(v, 'transmission'), ra: tech(v, 'rapports'), ins: v.inspiration,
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
      st: stats[s] ? [stats[s].vitesse, stats[s].acceleration, stats[s].maniabilite, stats[s].tout_terrain, ...(num(stats[s].solidite) != null ? [stats[s].solidite] : [])].map((x) => num(x) ?? null) : undefined,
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
  // source unique : data/armes-stats.json (partagé avec la rubrique Armes du site) dès qu'il existe, sinon l'ancienne copie de l'appli
  const AS = existe('data', 'armes-stats.json') ? lire('data', 'armes-stats.json') : existe('app', 'donnees', 'armes-stats.json') ? lire('app', 'donnees', 'armes-stats.json') : { armes: {} };
  const ids = new Set(carte.features.map((f) => f.properties.id));
  const lieu = (c) => (c && ids.has(c) ? c : undefined);
  // variantes uniques (format de la rubrique Armes du site, data/armes.json « variantes ») ; l'ancien format « uniques_carte »
  // reste lu, sans doublon (même règle que le site : un repère déjà couvert par une variante n'est pas répété)
  const PA = existe('data', 'photos-armes.json') ? lire('data', 'photos-armes.json') : null; // photos partagées avec le site
  const phSite = (t, id) => { if (!PA || !(PA[t === 'v' ? 'variantes' : 'armes'] || {})[id]) return undefined; const f = t === 'v' ? id : (PA.fichiers || {})[id] || id; return fs.existsSync(path.join(docs, 'photos', 'armes', ...(t === 'v' ? ['v'] : []), f + '.webp')) ? `photos/armes/${t === 'v' ? 'v/' : ''}${f}.webp` : undefined; }; // mêmes noms publics que le site (data/photos-armes.json → fichiers)
  const varCarte = new Set(A.armes.flatMap((w) => (w.variantes || []).flatMap((v) => v.carte || [])));
  // performances vérifiées, partagées avec le site (data/armes-perf.json) : barres, note globale, chargeur ; jamais reprises d'un modèle à sa variante
  const PF = existe('data', 'armes-perf.json') ? lire('data', 'armes-perf.json').armes : null;
  const statOk = (id) => (PF ? !!(PF[id] && PF[id].st) : !!(AS.armes[id] && !AS.armes[id].douteux && !AS.armes[id].ecart_gtabase)); // douteux / écart entre sources : non affiché
  const stDe = (id) => (PF ? (PF[id] && PF[id].st) || undefined : statOk(id) ? AS.armes[id].st : undefined);
  const perfDe = (id) => { const e = PF && PF[id]; return e ? { st: e.st || undefined, g: e.st && typeof e.globale === 'number' ? e.globale : undefined, cp: e.chargeur || undefined } : {}; };
  const conteste = (id) => !!(PF && PF[id] && PF[id].chargeur_conteste);
  const sgDe = (id) => (PF ? !!(PF[id] && PF[id].st && !((PF[id].sources || []).includes('niadb') && !(PF[id].sources || []).includes('gtabase'))) : statOk(id) && (AS.armes[id].src === 'gtabase' || AS.armes[id].gtabase_concorde));
  const armes = A.armes.map((w) => Object.fromEntries(Object.entries({
    id: w.id, n: w.nom, fam: w.famille, ok: w.statut === 'confirme' ? 1 : undefined, cond: w.condition,
    st: stDe(w.id), g: perfDe(w.id).g, cp: perfDe(w.id).cp,
    sg: sgDe(w.id) ? 1 : undefined, // sg : relevé GTABase (sinon crédit NiaDB avec lien)
    px: (w.achat || []).length ? Math.min(...w.achat.map((x) => x.prix).filter(Number.isFinite)) : undefined,
    ach: (w.achat || []).map((x) => ({ b: x.boutique, p: x.prix, c: lieu(x.carte) })),
    un: [...(w.variantes || []).map((v) => Object.fromEntries(Object.entries({ id: v.id, n: v.nom, c: lieu((v.carte || [])[0]), t: v.type, o: v.obtention, b: v.boutique, ph: phSite('v', v.id), ...perfDe(v.id) }).filter(([, x]) => x))),
      ...(w.uniques_carte || []).filter((x) => !varCarte.has(x.carte)).map((x) => ({ n: x.nom, c: lieu(x.carte) }))],
    cl: w.fiche && w.fiche.classe, fb: w.fiche && w.fiche.fabricant, ch: !conteste(w.id) && w.fiche && w.fiche.chargeur || undefined, d: w.fiche && w.fiche.description,
    fi: fs.existsSync(path.join(docs, 'armes', w.id, 'index.html')) ? 1 : undefined, // fiche complète du site embarquée
    phs: phSite('a', w.id),
  }).filter(([, x]) => x !== undefined && x !== null && x !== '' && !(Array.isArray(x) && !x.length) && !(typeof x === 'number' && !Number.isFinite(x)))));
  const armesInfo = { familles: [...new Set(armes.map((w) => w.fam))], regles: A.regles || [], uniques: (A.autres_uniques || []).filter((x) => !varCarte.has(x.carte)).map((x) => ({ n: x.nom, c: lieu(x.carte) })), stats: AS.source || null, creditPhotos: PA ? PA.credit : undefined };

  // missions : data/missions.json (ordre, chapitres, étapes) ; la fiche complète reste la page du site
  const M = existe('data', 'missions.json') ? lire('data', 'missions.json') : { chapitres: [], missions: [] };
  const missions = M.missions.filter((m) => fs.existsSync(path.join(docs, 'missions', m.id, 'index.html'))).map((m) => Object.fromEntries(Object.entries({
    id: m.id, k: m.num, ch: m.chapitre, n: m.nom, en: m.nomEn !== m.nom ? m.nomEn : undefined, nof: m.nomEn !== m.nom && m.titreFrancaisConfirme === false ? 1 : undefined,
    fac: m.facultative ? 1 : undefined, man: m.manquable ? 1 : undefined, tache: m.tache ? 1 : undefined,
    pe: (m.perso || []).join(','), dn: m.donneur, rc: m.recompense, rs: m.resume, et: m.etapes, bl: m.bloque,
  }).filter(([, x]) => x !== undefined && x !== null && x !== '' && !(Array.isArray(x) && !x.length))));
  const chapitres = M.chapitres.map((c) => ({ id: c.id, n: c.titre, r: c.resume }));
  // collections : types et emplacements tels que publiés par la page Collections du site (même liste d'identifiants que la carte) ;
  // le détail par secteur est lu dans la page du type embarquée
  const colIdx = fs.readFileSync(path.join(docs, 'collection', 'index.html'), 'utf8');
  const collections = [...colIdx.matchAll(/<a class="mini" href="\.\.\/collection\/([^/"]+)\/" style="--c:([^";]+)" data-col-type="([^"]*)">([\s\S]*?)<\/a>/g)].map(([, s, c, l, h]) => {
    const t = brut(h), m = t.match(/^([\d\s ]+)emplacements?\s*(.+)$/);
    return { s, c, n: m ? m[2] : t, ids: l.split(/\s+/).filter(Boolean) }; // liste exacte du site (même compteur que sa page Collections)
  }).filter((x) => x.ids.length && fs.existsSync(path.join(docs, 'collection', x.s, 'index.html')));
  // zone de chaque emplacement : nom de quartier ou de région de la carte le plus proche (mêmes repères que les étiquettes de la carte du site)
  const carteD = fs.existsSync(path.join(docs, 'data', 'carte.json')) ? JSON.parse(fs.readFileSync(path.join(docs, 'data', 'carte.json'), 'utf8')) : { features: [] };
  const posC = new Map(carteD.features.map((f) => [f.properties.id, f.geometry.coordinates]));
  const etiq = carteD.features.filter((f) => ['quartier', 'region'].includes(f.properties.sous)).map((f) => [f.properties.nom, ...f.geometry.coordinates]);
  const zones = etiq.map((e) => e[0]);
  for (const c of collections) c.z = c.ids.map((id) => { const p = posC.get(id.split('|')[0]); if (!p || !etiq.length) return -1; let b = 0, m = Infinity; etiq.forEach((e, i) => { const d2 = (e[1] - p[0]) ** 2 + (e[2] - p[1]) ** 2; if (d2 < m) { m = d2; b = i; } }); return b; });
  // codes : data/codes.json ; fiabilité = libellé exact de la page Codes du site (même règle de recoupement)
  const CO = existe('data', 'codes.json') ? lire('data', 'codes.json') : { categories: [], codes: [] };
  const pCodes = fs.existsSync(path.join(docs, 'codes', 'index.html')) ? fs.readFileSync(path.join(docs, 'codes', 'index.html'), 'utf8') : '';
  const fiab = (id) => { const i = pCodes.indexOf(`<article class="code" id="${id}"`); if (i < 0) return undefined; const m = pCodes.slice(i, i + 6000).match(/Fiabilité :<\/b>\s*([^<]+)</); return m ? m[1].trim() : undefined; };
  const codes = CO.codes.filter((c) => pCodes.includes(`id="${c.id}"`)).map((c) => Object.fromEntries(Object.entries({
    id: c.id, cat: c.cat, n: c.id === 'joueur-01' ? 'Code argent – 250 000 $' : c.nom, fn: c.id === 'joueur-01' ? c.nom : undefined, e: c.effet, d: c.deblocage, en: c.nomEn,
    sq: c.sequence && c.sequence.length ? c.sequence : undefined, va: c.variantes ? c.variantes.map((v) => ({ sq: v.sequence, s: v.sources.join(' et ') })) : undefined, fi: fiab(c.id),
  }).filter(([, x]) => x !== undefined && x !== null && x !== '')));
  const codesCat = CO.categories.map((k) => ({ id: k.id, n: k.nom, i: k.icon, c: k.color }));
  // astuces : data/astuces.json, seulement celles publiées ; « faite » = lg:done, comme sur le site
  const AST = existe('data', 'astuces.json') ? lire('data', 'astuces.json') : [];
  const favPage = (f) => { try { const m = fs.readFileSync(f, 'utf8').match(/data-fav='([^']+)'/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')) : {}; } catch (e) { return {}; } };
  const astuces = AST.filter((a) => fs.existsSync(path.join(docs, 'astuces', a.slug, 'index.html'))).map((a) => Object.fromEntries(Object.entries({
    s: a.slug, k: favPage(path.join(docs, 'astuces', a.slug, 'index.html')).c, cat: a.cat, t: a.titre, c: a.court, r: a.reponse, et: a.etapes, as: a.asavoir, du: a.duree, ni: a.niveau, st: a.statut,
  }).filter(([, x]) => x !== undefined && x !== null && x !== '' && !(Array.isArray(x) && !x.length))));
  // secrets : dossier « secrets » (data/dossiers.json), le même que la page du site ; liens carte validés
  const DOS = existe('data', 'dossiers.json') ? lire('data', 'dossiers.json').dossiers || [] : [];
  const sec = DOS.find((x) => x.slug === 'secrets');
  const secrets = sec && fs.existsSync(path.join(docs, 'dossiers', 'secrets', 'index.html')) ? {
    r: sec.reponse, faq: sec.faq || [],
    sec: sec.sections.map((z) => Object.fromEntries(Object.entries({ t: z.titre, i: z.intro, w: z.warn ? z.texte : undefined,
      it: (z.items || []).map((x) => Object.fromEntries(Object.entries({ t: x.t, d: x.d, c: lieu(x.carte) }).filter(([, y]) => y))) }).filter(([, y]) => y && !(Array.isArray(y) && !y.length)))),
  } : null;
  // compteurs = ceux affichés par le site (page Mon espace), donc toujours cohérents avec lui
  const compte = fs.readFileSync(path.join(docs, 'compte', 'index.html'), 'utf8');
  const totaux = [...compte.matchAll(/\/\s*([\d\s ]+)</g)].map((m) => Number(m[1].replace(/\D/g, '')));
  const nAstuces = Number((compte.match(/data-total="(\d+)"/) || [])[1]);
  // photos GTABase (reprises de GTA Life, sélection vérifiée : app/donnees/photos-gtabase.json, fichiers app/photos-gtabase/) :
  // photo principale de l'appli quand elle existe ; l'image du site reste affichée dans la fiche (« Dans le jeu »)
  const PG = existe('app', 'donnees', 'photos-gtabase.json') ? lire('app', 'donnees', 'photos-gtabase.json') : null;
  const pgOk = (t, id) => PG && existe('app', 'photos-gtabase', t, id + '.webp');
  // véhicules : quand le site a fait le choix photo par photo (data/photos-gtabase-vehicules.json), l'appli reprend la photo du site (pas de doublon)
  const PGV = existe('data', 'photos-gtabase-vehicules.json');
  for (const v of vehicules) if (!PGV && pgOk('v', v.s)) v.pg = 1;
  for (const w of armes) { if (w.phs) { w.ph = w.phs; delete w.phs; } else if (pgOk('a', w.id) && !(PA && (PA.ecartes || {})[w.id])) w.ph = 1; } // photo du site (partagée) en priorité
  // garages et propriétés (data/garages.json, mêmes données que la page Garages du site et la carte) : chiffres vérifiés seulement
  const GAR = existe('data', 'garages.json') ? lire('data', 'garages.json') : null, SRCS = lire('data', 'sources.json');
  const fid = new Map(carte.features.map((f) => [f.properties.id, f]));
  // photos des garages : uniquement des captures en jeu authentiques dont l'utilisation est autorisée, inscrites dans data/photos-lieux.json
  // pour le repère du garage (photo principale) ou sous « <repère>#entree », « #interieur »… (photos supplémentaires) ; aucune image de remplacement
  const PL = existe('data', 'photos-lieux.json') ? (lire('data', 'photos-lieux.json').lieux || {}) : {};
  const gPhotos = (g, f) => { if (!f) return undefined; const L = Object.entries(PL).filter(([k, x]) => (k === g.carte || k.startsWith(g.carte + '#')) && x && x.fichier && x.autorise !== false && existe('src', 'photos-lieux', x.fichier))
    .sort(([a], [b]) => (a === g.carte ? -1 : b === g.carte ? 1 : a.localeCompare(b)))
    .map(([, x]) => ({ u: 'photos-lieux/' + x.fichier, l: x.legende || undefined, c: x.credit || undefined }));
    if (L.length) return L; // une vraie capture autorisée remplace automatiquement l'illustration
    const ig = IG[g.id]; return ig ? [{ u: 'illustrations-garages/' + ig.fichier, m: ig.mini && existe('src', 'illustrations-garages', ig.mini) ? 'illustrations-garages/' + ig.mini : undefined, l: 'Illustration IA – aspect du lieu non vérifié', ia: 1 }] : undefined; };
  // illustrations IA non contractuelles (décision du propriétaire, 29/12/2026) : seulement celles validées au contrôle visuel
  const IG = Object.fromEntries(Object.entries(existe('data', 'illustrations-garages.json') ? (lire('data', 'illustrations-garages.json').garages || {}) : {}).filter(([, x]) => x && x.valide && x.fichier && existe('src', 'illustrations-garages', x.fichier)));
  const garages = GAR ? {
    verifie: GAR.verifie, version: GAR.version_jeu, total: GAR.total, cats: GAR.categories,
    achat: { app: GAR.achat.app, mission: GAR.achat.deblocage_mission, taux: GAR.achat.reduction.taux, reduc: GAR.achat.reduction.condition, trophee: GAR.achat.trophee, capacite: GAR.achat.capacite },
    buckme: GAR.buckme_gold ? GAR.buckme_gold.etapes : [], pas: GAR.pas_des_garages,
    planques: GAR.planques.map((p) => Object.fromEntries(Object.entries({ id: p.id, n: p.nom, z: p.zone, ch: p.chapitre, de: p.debut, fi: p.fin, c: p.carte && fid.has(p.carte) ? p.carte : undefined }).filter(([, y]) => y != null))),
    parkings: carte.features.filter((f) => f.properties.service === 'Parking').length,
    liste: GAR.proprietes.map((g) => { const f = g.carte && fid.get(g.carte); return Object.fromEntries(Object.entries({
      id: g.id, c: f ? g.carte : undefined, n: g.nom, va: g.variantes, t: g.categorie, z: g.zone, sec: g.secteur, px: g.prix || undefined, pxr: g.prixReduit || undefined, pl: g.places, ch: g.chapitre,
      ob: g.deblocage, mi: g.mission, v: g.vehicule, vs: g.vehicule_slug, vm: g.vehicule_modele, ed: g.edition, re: g.restriction, sv: g.services, no: g.note, man: g.manquable, co: g.code, ar: g.argent, pe: g.personnages,
      inc: g.incertain, ph: gPhotos(g, f),
      st: g.statut, ns: (g.sources || []).length, off: (g.sources || []).some((s) => SRCS[s] && SRCS[s].official) ? 1 : undefined,
      x: f ? Math.round(f.geometry.coordinates[0]) : undefined, y: f ? Math.round(f.geometry.coordinates[1]) : undefined,
    }).filter(([, y]) => y !== undefined && y !== null && y !== '')); }),
  } : undefined;
  return {
    creditPG: PG ? PG.credit : undefined, garages,
    totaux: { missions: totaux[0], objets: totaux[1], astuces: nAstuces, vehicules: vehicules.length, reperes: carte.features.filter((f) => !f.properties.label).length },
    groupes, vehicules, armes, armesInfo, chapitres, missions, sourceVeh: NI.source || null,
    collections, zones, codes, codesCat, astuces, secrets,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const d = donneesAppli();
  const out = process.argv[2] || path.join(ROOT, 'app', 'www', 'data', 'ui-donnees.json');
  fs.writeFileSync(out, JSON.stringify(d));
  const v = d.vehicules;
  console.log(`ui-donnees : ${d.collections.length} collections (${d.collections.reduce((n, c) => n + c.ids.length, 0)} emplacements), ${d.codes.length} codes, ${d.astuces.length} astuces, secrets ${d.secrets ? d.secrets.sec.reduce((n, z) => n + (z.it || []).length, 0) : 0}, ${d.armes.length} armes (stats ${d.armes.filter((x) => x.st).length}), ${d.missions.length} missions, ${v.length} véhicules (photo ${v.filter((x) => x.im).length}, stats ${v.filter((x) => x.st).length}, prix ${v.filter((x) => x.px).length}, repères ${v.filter((x) => x.rep).length}) · totaux ${JSON.stringify(d.totaux)}`);
}
