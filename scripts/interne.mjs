// Données internes (registre des glitchs, sources, rapports SEO et Search Console, suivi quotidien) :
// stockées dans Supabase (tables interne_*, supabase/interne.sql), lisibles seulement par l'administrateur
// connecté ou avec un jeton dédié (en-tête x-interne-token). Aucune clé de service.
//
//   node scripts/interne.mjs recevoir [--si-absent] [chemin|préfixe/ …]   (défaut : fichiers nécessaires au build)
//   node scripts/interne.mjs envoyer <fichier|dossier …>                    (fichiers texte uniquement)
//   node scripts/interne.mjs liste
//
// Jeton : variable d'environnement INTERNE_JETON (secret GitHub Actions). Il n'est jamais affiché.
// --si-absent (transition) : sans jeton, ou si les tables n'existent pas encore, on garde les fichiers du dépôt.
// INTERNE_OBLIGATOIRE=1 (après la migration) : l'absence des données internes arrête la publication.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'site.json'), 'utf8'));
const { url, cle } = site.comptes || {};
export const BUILD = ['data/glitchs.json', 'data/sources.json']; // lus par build.mjs et verifier.mjs
const TEXTE = /\.(json|jsonl|md|txt|csv|html)$/i;
const CHEMIN = /^[A-Za-z0-9][A-Za-z0-9._/-]{0,250}$/;

const args = process.argv.slice(2);
const cmd = args.shift();
const siAbsent = args.includes('--si-absent');
const cibles = args.filter((a) => !a.startsWith('--'));
const jeton = process.env.INTERNE_JETON || '';
const obligatoire = process.env.INTERNE_OBLIGATOIRE === '1';

function arret(msg) { console.error(msg); process.exit(1); }
function repli(msg) {
  if (obligatoire || !siAbsent) arret(`données internes indisponibles : ${msg}`);
  console.log(`données internes : ${msg} → fichiers du dépôt conservés (transition)`);
  process.exit(0);
}

async function rpc(nom, corps) {
  const res = await fetch(`${url}/rest/v1/rpc/${nom}`, {
    method: 'POST',
    headers: { apikey: cle, 'Content-Type': 'application/json', Accept: 'application/json', 'x-interne-token': jeton },
    body: JSON.stringify(corps),
  });
  const t = await res.text();
  if (!res.ok) { const e = new Error(`HTTP ${res.status} ${t.slice(0, 200)}`); e.status = res.status; throw e; }
  return t ? JSON.parse(t) : null;
}

function fichiers(cible) {
  const abs = path.join(ROOT, cible);
  if (!fs.existsSync(abs)) arret(`introuvable : ${cible}`);
  if (fs.statSync(abs).isFile()) return [cible];
  return fs.readdirSync(abs, { recursive: true }).map((f) => path.posix.join(cible, String(f).split(path.sep).join('/')))
    .filter((f) => fs.statSync(path.join(ROOT, f)).isFile() && TEXTE.test(f));
}

if (!url || !cle) arret('Supabase non configuré (data/site.json → comptes)');
if (!['recevoir', 'envoyer', 'liste'].includes(cmd)) arret('usage : recevoir [--si-absent] [chemins] | envoyer <fichiers> | liste');
if (!jeton) { if (cmd === 'recevoir') repli('aucun jeton (INTERNE_JETON)'); arret('aucun jeton (INTERNE_JETON)'); }

if (cmd === 'liste') {
  const l = await rpc('interne_lire', { chemins: null, avec_contenu: false });
  for (const f of l) console.log(`${f.chemin}\t${f.taille} o\t${f.maj}`);
  console.log(`${l.length} fichier(s)`);
} else if (cmd === 'recevoir') {
  const demandes = cibles.length ? cibles : BUILD;
  let l;
  try { l = await rpc('interne_lire', { chemins: demandes, avec_contenu: true }); }
  catch (e) { if (e.status === 401 || e.status === 403) arret(`accès refusé (jeton invalide ou révoqué) : ${e.message}`); repli(e.message); }
  const manquants = demandes.filter((d) => !d.endsWith('/') && !l.some((f) => f.chemin === d));
  if (manquants.length) repli(`absents de Supabase : ${manquants.join(', ')}`);
  for (const f of l) {
    if (crypto.createHash('sha256').update(f.contenu, 'utf8').digest('hex') !== f.sha256) arret(`empreinte incorrecte : ${f.chemin}`);
    const abs = path.join(ROOT, f.chemin);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, f.contenu);
  }
  console.log(`données internes : ${l.length} fichier(s) reçu(s)`);
} else {
  if (!cibles.length) arret('envoyer : préciser des fichiers ou dossiers');
  const liste = cibles.flatMap(fichiers);
  const refus = liste.filter((f) => !CHEMIN.test(f));
  if (refus.length) arret(`noms de fichiers non acceptés : ${refus.join(', ')}`);
  let n = 0, inch = 0;
  for (const f of liste) {
    const r = await rpc('interne_ecrire', { p_chemin: f, p_contenu: fs.readFileSync(path.join(ROOT, f), 'utf8') });
    if (r === 'inchangé') inch++; else n++;
  }
  console.log(`données internes : ${n} fichier(s) enregistré(s), ${inch} inchangé(s)`);
}
