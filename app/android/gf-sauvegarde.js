/* GF Facile — sauvegarde locale hors ligne, sans compte ni transmission. */
(() => {
  'use strict';
  const FORMAT = 'gf-facile-local-v1', MAX = 2_000_000;
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
  const safeId = x => typeof x === 'string' && x.length > 0 && x.length <= 512 &&
    /^[\p{L}\p{N}\p{M}_.:~+| -]+$/u.test(x) &&
    !/(?:^|[:|~])(?:__proto__|prototype|constructor)(?:$|[:|~])/i.test(x);
  const safeText = (x, n) => typeof x === 'string' && x.length <= n && !/[\x00-\x1f\x7f<>]/.test(x);
  const keys = (o, allowed) => obj(o) && Object.keys(o).every(k => allowed.includes(k));
  const list = (a, v, n = 30000) => Array.isArray(a) && a.length <= n && a.every(v);
  // Les anciennes pages de favoris interpolent certains champs sans échappement.
  // N'accepter que des identifiants, couleurs et chemins locaux sans traversée.
  const path = x => typeof x === 'string' && x.length <= 512 &&
    /^[a-zA-Z0-9_][a-zA-Z0-9_./#?=&-]*$/.test(x) && !x.includes('..') && !x.includes('//');
  const fav = f => keys(f, ['id','type','t','u','i','c','ts']) &&
    typeof f.id === 'string' && /^[a-zA-Z0-9_.:~+-]+$/.test(f.id) && safeId(f.id) &&
    ['vehicule','garage','arme','astuce','lieu','code','glitch','mission','secret','collection'].includes(f.type) &&
    safeText(f.t, 300) && path(f.u) && typeof f.i === 'string' && /^[a-zA-Z0-9_-]{1,60}$/.test(f.i) &&
    typeof f.c === 'string' && /^#[0-9a-f]{3,8}$/i.test(f.c) && (!own(f,'ts') || int(f.ts, 8640000000000000));
  const mapInts = (o, v) => obj(o) && Object.keys(o).length <= 10000 &&
    Object.keys(o).every(k => safeId(k) && v(o[k]));
  const validations = {
    'lg:missions': a => list(a, safeId),
    'lg:done': a => list(a, safeId),
    'lg:carte-trouves': a => list(a, safeId),
    'lg:favs': a => list(a, fav, 10000),
    'gf:epingles': a => list(a, safeId, 10000),
    'gf:etapes': o => mapInts(o, n => int(n,10000)),
    'gf:obj': o => mapInts(o, a => list(a, n => int(n,10000),10000)),
    'gf:profil': o => keys(o,['p','av','ban']) && (!own(o,'p') || safeText(o.p,20)) &&
      (!own(o,'av') || int(o.av,7)) && (!own(o,'ban') || int(o.ban,5)),
    'gf:vedette': x => x === '' || safeId(x)
  };
  const labels = {
    'lg:missions':'Missions', 'lg:done':'Astuces lues', 'lg:carte-trouves':'Collections, garages et inventaire',
    'lg:favs':'Favoris', 'gf:epingles':'Favoris épinglés', 'gf:etapes':'Étapes de guides',
    'gf:obj':'Objectifs de missions', 'gf:profil':'Profil local', 'gf:vedette':'Véhicule vedette'
  };
  const fail = msg => { throw new Error(msg); };
  function validate(d) {
    if (!obj(d) || Object.keys(d).some(k => !own(validations,k))) fail('Format ou rubrique non autorisée.');
    for (const [k,v] of Object.entries(d)) if (!validations[k](v)) fail('Données non valides : '+labels[k]+'.');
    return d;
  }
  function exportText(storage) {
    const d = Object.create(null);
    for (const k of Object.keys(validations)) {
      const raw = storage.getItem(k);
      if (raw !== null) {
        try { d[k] = JSON.parse(raw); } catch { fail('Données locales illisibles : '+labels[k]+'.'); }
      }
    }
    validate(d);
    const s = JSON.stringify({format:FORMAT, donnees:d});
    if (s.length > MAX) fail('Sauvegarde trop volumineuse.');
    return s;
  }
  function parse(s) {
    if (typeof s !== 'string' || s.length > MAX) fail('Sauvegarde trop volumineuse.');
    let b; try { b = JSON.parse(s); } catch { fail('Ce texte n’est pas une sauvegarde valide.'); }
    if (!keys(b,['format','donnees']) || b.format !== FORMAT) fail('Format de sauvegarde non reconnu.');
    return validate(b.donnees);
  }
  const empty = x => typeof x === 'string' ? x === '' : Array.isArray(x) ? x.length === 0 : obj(x) && Object.keys(x).length === 0;
  function plan(storage, s) {
    const data = parse(s), changes = [], conflicts = [];
    for (const [k,v] of Object.entries(data)) {
      const before = storage.getItem(k), after = JSON.stringify(v);
      if (before === null) { changes.push({k,before,after}); continue; }
      let cur; try { cur = JSON.parse(before); } catch { conflicts.push(labels[k]); continue; }
      if (JSON.stringify(cur) === after) continue;
      if (empty(cur) && validations[k](cur)) changes.push({k,before,after});
      else conflicts.push(labels[k]);
    }
    if (conflicts.length) fail('Restauration refusée : progression existante différente ('+conflicts.join(', ')+'). Rien n’a été modifié.');
    return {changes, labels:Object.keys(data).map(k=>labels[k])};
  }
  function restore(storage, s) {
    // Recontrôle au clic ; aucune suppression ni fusion ambiguë de véhicules.
    const {changes} = plan(storage,s);
    const done = [];
    try {
      for (const c of changes) { storage.setItem(c.k,c.after); done.push(c); }
    } catch {
      let rolledBack = true;
      for (const c of done.reverse()) try {
        if (c.before === null) storage.removeItem(c.k); else storage.setItem(c.k,c.before);
      } catch { rolledBack = false; }
      fail(rolledBack ? 'Stockage indisponible : restauration annulée.' : 'Erreur de stockage : le retour arrière est incomplet. Conserve ta sauvegarde.');
    }
    return changes.length;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {exportText,parse,plan,restore};
  if (typeof document === 'undefined') return;
  const $ = id => document.getElementById(id);
  const status = (s, err=false) => { $('etat').textContent = s; $('etat').className = err ? 'error' : 'success'; };
  const field = $('export'), input = $('importer'), apply = $('restaurer');
  let checked = null;
  $('generer').addEventListener('click', () => {
    try { field.value = exportText(localStorage); field.focus(); field.select(); status('Sauvegarde prête. Copie le texte et conserve-le en lieu sûr.'); }
    catch (e) { field.value = ''; status(e.message,true); }
  });
  $('copier').addEventListener('click', async () => {
    if (!field.value) { status('Crée d’abord ta sauvegarde.',true); return; }
    field.focus(); field.select();
    try { await navigator.clipboard.writeText(field.value); status('Sauvegarde copiée.'); }
    catch { status('Texte sélectionné : utilise la commande Copier de ton appareil.'); }
  });
  input.addEventListener('input', () => { checked = null; apply.disabled = true; });
  $('verifier').addEventListener('click', () => {
    checked = null; apply.disabled = true;
    try {
      const p = plan(localStorage,input.value);
      checked = input.value; apply.disabled = !p.changes.length;
      status(p.changes.length ? 'Sauvegarde vérifiée : '+p.labels.join(', ')+'. '+p.changes.length+' rubrique(s) à restaurer.' : 'Rien à restaurer : données identiques ou sauvegarde vide.');
    } catch (e) { status(e.message,true); }
  });
  apply.addEventListener('click', () => {
    if (checked === null || checked !== input.value) return;
    try { const n = restore(localStorage,checked); status(n+' rubrique(s) restaurée(s). Tu peux revenir à ton profil.'); input.value = ''; }
    catch (e) { status(e.message,true); }
    checked = null; apply.disabled = true;
  });
})();
