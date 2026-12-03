// Mises à jour du contenu de l'appli : DONNÉES SEULEMENT (data/*.json), jamais de code.
// - manifeste(dossier) : décrit les fichiers de données (empreinte sha256, taille) avec un numéro de version.
// - en ligne de commande : prépare dans app/contenu-distant/ le paquet à publier plus tard sur le site
//   (rien n'est publié par ce script ; la mise en ligne demandera l'accord du propriétaire).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const FORMAT = 1;
export const APP_MIN = 1; // version minimale de l'appli capable de lire ce format
export const NOM_AUTORISE = /^data\/[a-z0-9-]+\.json$/;

export function manifeste(racine, version) {
  const fichiers = {};
  for (const f of fs.readdirSync(path.join(racine, 'data')).sort()) {
    const rel = `data/${f}`;
    if (!NOM_AUTORISE.test(rel)) continue;
    const b = fs.readFileSync(path.join(racine, rel));
    JSON.parse(b.toString('utf8')); // un fichier illisible ne part jamais
    fichiers[rel] = { sha256: crypto.createHash('sha256').update(b).digest('hex'), taille: b.length };
  }
  return { format: FORMAT, version, appMin: APP_MIN, fichiers };
}

export const versionMaintenant = () => Number(new Date().toISOString().replace(/\D/g, '').slice(0, 12));

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const SRC = path.join(ROOT, 'docs'), OUT = path.join(ROOT, 'app', 'contenu-distant');
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
  const m = manifeste(SRC, versionMaintenant());
  for (const rel of Object.keys(m.fichiers)) fs.copyFileSync(path.join(SRC, rel), path.join(OUT, rel));
  fs.writeFileSync(path.join(OUT, 'manifeste.json'), JSON.stringify(m, null, 1));
  console.log(`app/contenu-distant : version ${m.version}, ${Object.keys(m.fichiers).length} fichiers de données`);
}
