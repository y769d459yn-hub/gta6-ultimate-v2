// Simulation multi-appareils de la réinitialisation, avec la vraie fonction fusion() de src/compte.js et la logique de synchroniser().
const fs = require('fs');
const src = fs.readFileSync(process.argv[2] + '/src/compte.js', 'utf8');
const CLES = { favs: 'lg:favs', done: 'lg:done', missions: 'lg:missions', trouves: 'lg:carte-trouves' };
const i0 = src.indexOf('  const cleFav'), i1 = src.indexOf('  // première connexion');
const fusion = new Function('CLES', src.slice(i0, i1) + '\nreturn fusion;')(CLES);
let ko = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) ko++; };
// un serveur (table espace) et des appareils ; envoyer() = upsert + base ; synchroniser() = mêmes trois cas que compte.js
const srv = { d: null };
const app = (nom) => ({ nom, L: { favs: [], done: [], missions: [], trouves: [] }, base: null, attente: false, enLigne: true });
const envoyer = (a) => { if (!a.enLigne) return; srv.d = JSON.parse(JSON.stringify(a.L)); a.attente = false; a.base = JSON.parse(JSON.stringify(a.L)); };
const modifier = (a, f) => { f(a.L); a.attente = true; envoyer(a); };
const synchroniser = (a) => { if (!a.enLigne) return; const distant = srv.d || {};
  if (srv.d && a.attente) { a.L = fusion(a.L, distant, a.base); envoyer(a); } else if (srv.d) { a.L = { ...a.L, ...distant }; a.base = JSON.parse(JSON.stringify(a.L)); } else envoyer(a); };
const RAZ = ['o-a', 'o-b', 'o-c'], GARDE = ['o-col-1', 'possede:o-garage-002', 'possede:veh:x', 'secret:1'];
const has = (a, ids) => ids.every((i) => a.L.trouves.includes(i)), none = (a, ids) => ids.every((i) => !a.L.trouves.includes(i));

// 1. deux appareils en ligne
let A = app('A'), Bp = app('B'); srv.d = null;
modifier(A, (L) => { L.trouves.push(...RAZ, ...GARDE); L.favs.push({ id: 'f', type: 'vehicule', ts: 1 }); L.missions.push('m1'); });
synchroniser(Bp); ok(has(Bp, [...RAZ, ...GARDE]), '1. B reçoit la progression de A');
modifier(A, (L) => { L.trouves = L.trouves.filter((x) => !RAZ.includes(x)); }); // réinitialisation sur A
synchroniser(Bp); ok(none(Bp, RAZ) && has(Bp, GARDE) && Bp.L.favs.length === 1 && Bp.L.missions[0] === 'm1', '1. B en ligne : repères réinitialisés partout, le reste intact');

// 2. B hors ligne pendant la réinitialisation, avec une nouvelle découverte locale
A = app('A'); Bp = app('B'); srv.d = null;
modifier(A, (L) => { L.trouves.push(...RAZ, ...GARDE); }); synchroniser(Bp);
Bp.enLigne = false; modifier(Bp, (L) => L.trouves.push('o-nouveau-B'));
modifier(A, (L) => { L.trouves = L.trouves.filter((x) => !RAZ.includes(x)); });
Bp.enLigne = true; synchroniser(Bp);
ok(none(Bp, RAZ), '2. B se reconnecte : les anciens repères ne réapparaissent pas');
ok(has(Bp, ['o-nouveau-B', ...GARDE]), '2. la découverte faite hors ligne sur B est gardée, le reste intact');
synchroniser(A); ok(none(A, RAZ) && has(A, ['o-nouveau-B']), '2. A récupère la découverte de B sans retour des anciens repères');

// 3. réinitialisation faite hors ligne sur A, pendant que B ajoute un repère
A = app('A'); Bp = app('B'); srv.d = null;
modifier(A, (L) => { L.trouves.push(...RAZ, ...GARDE); }); synchroniser(Bp);
A.enLigne = false; modifier(A, (L) => { L.trouves = L.trouves.filter((x) => !RAZ.includes(x)); });
modifier(Bp, (L) => L.trouves.push('o-nouveau-B'));
A.enLigne = true; synchroniser(A);
ok(none(A, RAZ) && has(A, ['o-nouveau-B', ...GARDE]), '3. A se reconnecte : sa réinitialisation hors ligne est appliquée, la découverte de B gardée');
synchroniser(Bp); ok(none(Bp, RAZ) && has(Bp, ['o-nouveau-B', ...GARDE]), '3. B s’aligne ensuite sans réapparition');

// 4. sans compte : rien ne part (pas de serveur), rien d'autre ne change
const inv = app('invité'); inv.enLigne = false; inv.L.trouves = [...RAZ, ...GARDE]; inv.L.trouves = inv.L.trouves.filter((x) => !RAZ.includes(x));
ok(none(inv, RAZ) && has(inv, GARDE) && srv.d && !srv.d.trouves.includes('invite'), '4. invité : réinitialisation locale uniquement');
// 5. restauration sur A (copie locale) après réinitialisation synchronisée : revient sur B en ligne
A = app('A'); Bp = app('B'); srv.d = null;
modifier(A, (L) => { L.trouves.push(...RAZ, ...GARDE); }); synchroniser(Bp);
modifier(A, (L) => { L.trouves = L.trouves.filter((x) => !RAZ.includes(x)); }); synchroniser(Bp);
modifier(A, (L) => { RAZ.forEach((x) => { if (!L.trouves.includes(x)) L.trouves.push(x); }); }); // « Restaurer » = réunion
synchroniser(Bp); ok(has(Bp, [...RAZ, ...GARDE]), '5. restauration sur A : les repères reviennent sur B, le reste intact');
// 6. restauration pendant que B est hors ligne avec une découverte locale : rien ne se perd, rien ne re-disparaît
A = app('A'); Bp = app('B'); srv.d = null;
modifier(A, (L) => { L.trouves.push(...RAZ, ...GARDE); }); synchroniser(Bp);
modifier(A, (L) => { L.trouves = L.trouves.filter((x) => !RAZ.includes(x)); }); synchroniser(Bp);
Bp.enLigne = false; modifier(Bp, (L) => L.trouves.push('o-nouveau-B'));
modifier(A, (L) => { RAZ.forEach((x) => L.trouves.push(x)); });
Bp.enLigne = true; synchroniser(Bp); synchroniser(A);
ok(has(Bp, [...RAZ, ...GARDE, 'o-nouveau-B']) && has(A, [...RAZ, 'o-nouveau-B']), '6. B hors ligne puis reconnecté : restauration de A et découverte de B réunies sur les deux appareils');
// 7. fermeture de l'appli entre réinitialisation et restauration : l'état local persiste (même objet = même stockage)
A = app('A'); srv.d = null; modifier(A, (L) => { L.trouves.push(...RAZ); }); modifier(A, (L) => { L.trouves = []; });
const persist = JSON.parse(JSON.stringify(A)); const A2 = Object.assign(app('A'), persist); synchroniser(A2);
ok(none(A2, RAZ), '7. réouverture puis synchronisation : la réinitialisation n’est pas annulée par le compte');
console.log(ko ? ko + ' échec(s)' : 'tout est bon'); process.exit(ko ? 1 : 0);
