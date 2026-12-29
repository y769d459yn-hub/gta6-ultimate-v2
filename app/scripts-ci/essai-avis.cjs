// Usage : node app/scripts-ci/essai-avis.cjs (depuis la racine du dépôt)
// essai ciblé de la demande d'avis (natif.js, dernier bloc) : conditions, plafonds, jamais au 1er lancement
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync('app/natif.js', 'utf8'); const bloc = src.slice(src.lastIndexOf("/* Demande d'avis App Store"));
let ko = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) ko++; };
function lancer(etat, { plateforme = 'ios', methode = true, cache = false } = {}) {
  const LS = new Map(Object.entries(etat)), appels = [], timers = [];
  const ctx = { JSON, Date, Math, localStorage: { getItem: (k) => LS.has(k) ? LS.get(k) : null, setItem: (k, v) => LS.set(k, String(v)) },
    sessionStorage: { getItem: () => null, setItem: () => {} }, document: { hidden: cache }, setTimeout: (f) => { timers.push(f); return 1; },
    window: {}, Promise };
  ctx.window.Capacitor = { isNativePlatform: () => true, getPlatform: () => plateforme, Plugins: { Contenu: methode ? { demanderAvis: () => { appels.push(1); return Promise.resolve({}); } } : {} } };
  vm.runInNewContext(bloc, ctx);
  return { w: ctx.window, appels, timers, LS, lire: () => JSON.parse(LS.get('gf:avis') || '{}') };
}
const J = 864e5, vieux = Date.now() - 10 * J;
(async () => {
  let r = lancer({}); for (let i = 0; i < 5; i++) r.w.gfAvisSucces(); r.timers.splice(0).forEach((f) => f());
  ok(r.appels.length === 0, 'premier lancement : aucune demande, même après 5 succès');
  const pret = { 'gf:avis': JSON.stringify({ debut: vieux, jours: ['2026-12-20', '2026-12-25'], lancements: 3, succes: 2 }) };
  r = lancer(pret); r.w.gfAvisSucces(); r.timers.splice(0).forEach((f) => f()); await 0;
  ok(r.appels.length === 1, 'utilisateur régulier (4 lancements, 2 jours, 3 succès) : une demande après un succès');
  ok(r.lire().demandes && r.lire().demandes.length === 1, 'date de la demande enregistrée');
  r.w.gfAvisSucces(); r.timers.splice(0).forEach((f) => f()); await 0;
  ok(r.appels.length === 1, 'pas de nouvelle demande dans les 120 jours');
  const plaf = JSON.parse(pret['gf:avis']); plaf.demandes = [Date.now() - 300 * J, Date.now() - 200 * J, Date.now() - 130 * J];
  r = lancer({ 'gf:avis': JSON.stringify(plaf) }); r.w.gfAvisSucces(); r.timers.splice(0).forEach((f) => f()); await 0;
  ok(r.appels.length === 0, 'plafond de 3 demandes par an respecté');
  const recent = JSON.parse(pret['gf:avis']); recent.debut = Date.now() - J;
  r = lancer({ 'gf:avis': JSON.stringify(recent) }); r.w.gfAvisSucces(); r.timers.splice(0).forEach((f) => f()); await 0;
  ok(r.appels.length === 0, 'installée depuis moins de 3 jours : aucune demande');
  r = lancer(pret, { plateforme: 'android' }); ok(!r.w.gfAvisSucces, 'Android : rien (pas de fenêtre Google Play ajoutée)');
  r = lancer(pret, { methode: false }); ok(!r.w.gfAvisSucces, 'binaire 1.0.0/1.0.1 sans la méthode native : rien');
  r = lancer(pret, { cache: true }); r.w.gfAvisSucces(); r.timers.splice(0).forEach((f) => f()); await 0;
  ok(r.appels.length === 0, 'appli passée en arrière-plan avant le délai : aucune demande');
  const ui = fs.readFileSync('app/ui/ui.js', 'utf8');
  ok((ui.match(/window\.gfAvisSucces\(\)/g) || []).length === 3, 'déclenchée uniquement par : mission faite, objet trouvé, secret découvert');
  ok(!/demanderAvis/.test(ui), 'aucun bouton « Noter » ne déclenche la fenêtre');
  const ev = ui.indexOf('Évaluer l’application');
  ok(ev > 0 && /apps\.apple\.com\/app\/id6848823019\?action=write-review/.test(ui), 'Paramètres : accès permanent « Évaluer l’application » (lien officiel d’avis App Store)');
  ok(/getPlatform\(\) === 'ios'[^\n]*Évaluer l’application/.test(ui), '« Évaluer l’application » affiché seulement dans l’appli iOS');
  console.log(ko ? ko + ' échec(s)' : 'tout est bon'); process.exit(ko ? 1 : 0);
})();
