/* GTA 6 Facile — Mon garage : véhicules possédés (plusieurs exemplaires possibles), recherchés, rangement et valeur.
   Stockage dans lg:carte-trouves (liste synchronisée avec le compte, ignorée par le compteur de la carte) :
   - exemplaire : « possede:veh:<slug> » (premier exemplaire) ou « possede:veh:<slug>~<clé> » (exemplaires suivants) ;
   - détails d'un exemplaire : « possede:vinfo:<exemplaire>|<garage>|<valeur>|<horodatage> » (le plus récent l'emporte) ;
   - recherché : « possede:vsouhait:<slug> ».
   Garages possédés : « possede:<id du repère> » (page Garages) + une place personnelle par personnage.
   Partage : #v=slug.slug*2… (liste de modèles seulement, aucune donnée personnelle). */
(() => {
  const root = document.querySelector('[data-gv]'); if (!root) return;
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const R = document.body.dataset.root || '../';
  const KEY = 'lg:carte-trouves', P = 'possede:veh:', W = 'possede:vsouhait:', I = 'possede:vinfo:';
  const PERSO = [{ id: 'perso-jason', n: 'Place personnelle de Jason', pl: 1, perso: 1 }, { id: 'perso-lucia', n: 'Place personnelle de Lucia', pl: 1, perso: 1 }];
  const lire = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const ecrire = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} };
  const dol = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ')} $`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const slugDe = (inst) => inst.split('~')[0];
  const toast = (m) => window.LG && LG.toast && LG.toast(m, 'check');
  let D = null, BY = {}, GAR = [], tab = 'own', lim = 60;

  // lien partagé : #v=slug.slug*2 (modèles connus seulement)
  function partage() {
    const m = location.hash.match(/^#v=([a-z0-9.*-]+)$/); if (!m) return null;
    const L = []; for (const t of m[1].split('.')) { const [s, n] = t.split('*'); if (BY[s]) for (let i = 0; i < Math.min(20, Math.max(1, +n || 1)); i++) L.push(s); }
    return L;
  }
  function etat(a = lire()) {
    const own = [], want = new Set(), info = {}, gar = new Set();
    for (const x of a) {
      if (typeof x !== 'string') continue;
      if (x.startsWith(P)) { const i = x.slice(P.length); if (i && !own.includes(i)) own.push(i); }
      else if (x.startsWith(W)) want.add(x.slice(W.length));
      else if (x.startsWith(I)) { const [s, g, v, t] = x.slice(I.length).split('|'); if (!info[s] || (+t || 0) >= info[s].t) info[s] = { g: g || '', v: v === '' || v == null || isNaN(+v) ? null : +v, t: +t || 0 }; }
      else if (x.startsWith('possede:') && !x.startsWith('possede:arme:')) gar.add(x.slice(8));
    }
    return { a, own, want, info, gar };
  }
  // après une fusion de comptes (union des listes) : une seule fiche de détails par exemplaire, aucune orpheline
  function compacter() {
    const a = lire(), e = etat(a), garde = new Set(e.own.map((i) => `${I}${i}|${e.info[i] ? `${e.info[i].g}|${e.info[i].v == null ? '' : e.info[i].v}|${e.info[i].t}` : ''}`));
    const b = a.filter((x) => typeof x !== 'string' || !x.startsWith(I) || garde.has(x));
    const vus = new Set(), c = b.filter((x) => { if (typeof x !== 'string' || !x.startsWith(I)) return true; const k = x.slice(I.length).split('|')[0]; if (vus.has(k)) return false; vus.add(k); return true; });
    if (c.length !== a.length) ecrire(c);
  }
  const garages = (e) => [...PERSO, ...D.garages.filter((g) => e.gar.has(g.id))];
  const occupe = (e, gid, sauf) => e.own.filter((i) => i !== sauf && e.info[i] && e.info[i].g === gid).length;
  const valeur = (inst, e) => { const i = e.info[inst], x = BY[slugDe(inst)]; return i && i.v != null ? { v: i.v, est: false } : x && x.g ? { v: x.g, est: true } : null; };
  function modifier(fn) { const e = etat(); ecrire(fn(e.a.slice(), e)); rendu(); }
  const sans = (a, f) => a.filter((x) => !(typeof x === 'string' && f(x)));
  function ajouter(s) {
    modifier((a, e) => {
      const n = e.own.filter((i) => slugDe(i) === s).length;
      a = sans(a, (x) => x === W + s);
      a.push(P + (n || e.own.includes(s) ? `${s}~${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}` : s));
      return a;
    });
  }
  function retirer(inst) { modifier((a) => sans(a, (x) => x === P + inst || x.startsWith(I + inst + '|'))); }
  function details(inst, g, v) {
    modifier((a) => { a = sans(a, (x) => x.startsWith(I + inst + '|')); a.push(`${I}${inst}|${g || ''}|${v == null || v === '' || isNaN(v) ? '' : Math.max(0, Math.round(v))}|${Date.now()}`); return a; });
  }

  function carteHTML(x, e, inst, lecture, rang) {
    const s = x.s, nOwn = e.own.filter((i) => slugDe(i) === s).length, want = e.want.has(s);
    const i = (inst && e.info[inst]) || {}, val = inst ? valeur(inst, e) : null;
    const tags = [`<span>${esc(D.types[x.t] || 'Autres')}${x.c && norm(x.c) !== norm(D.types[x.t] || '') ? ' · ' + esc(x.c) : ''}</span>`, x.u ? '<span class="t-u">Emplacement unique connu</span>' : '', x.g ? `<span class="t-g">Randy : ${dol(x.g)}</span>` : '', rang ? `<span>Exemplaire ${rang}</span>` : ''].join('');
    const img = x.im ? `<img src="${R}${esc(x.im)}" alt="" loading="lazy" decoding="async">` : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 13l2-5a2 2 0 012-1h10a2 2 0 012 1l2 5v5h-2a2 2 0 01-4 0H9a2 2 0 01-4 0H3z"/></svg>';
    let bas = '';
    if (!lecture && inst) {
      const G = garages(e); if (i.g && !G.some((g) => g.id === i.g)) { const o = D.garages.find((g) => g.id === i.g); if (o) G.push({ ...o, perdu: 1 }); }
      const opts = ['<option value="">Non rangé</option>', ...G.map((g) => { const n = occupe(e, g.id, inst), plein = n >= g.pl && g.id !== i.g; return `<option value="${esc(g.id)}"${g.id === i.g ? ' selected' : ''}${plein ? ' disabled' : ''}>${esc(g.n)} (${n + (g.id === i.g ? 1 : 0)}/${g.pl})${plein ? ' · complet' : ''}${g.perdu ? ' · non coché comme possédé' : ''}</option>`; })].join('');
      bas = `<div class="gv-row"><label>Garage<select data-gv-g>${opts}</select></label><label>Valeur ($)<input type="number" inputmode="numeric" min="0" step="100" data-gv-v value="${i.v != null ? i.v : ''}" placeholder="${val && val.est ? val.v : 'scan WAiNK'}"></label></div>
      <div class="gv-btns"><button type="button" class="btn btn--ghost" data-gv-del>Retirer</button><button type="button" class="btn btn--ghost" data-gv-add>+ Un exemplaire</button></div>`;
    } else if (!lecture) {
      bas = `<div class="gv-btns"><button type="button" class="btn btn--ghost" data-gv-add aria-pressed="${nOwn > 0}">${nOwn ? `Dans mon garage (×${nOwn}) · + 1` : 'Je l’ai'}</button><button type="button" class="btn btn--ghost" data-gv-want aria-pressed="${want}">${want ? 'Recherché ✓' : 'Je le cherche'}</button></div>`;
    }
    return `<li class="gv-it${nOwn && !lecture ? ' is-own' : ''}" data-s="${esc(s)}"${inst ? ` data-i="${esc(inst)}"` : ''}><div class="gv-img">${img}</div><div class="gv-body"><h3 class="gv-n"><a href="${R}vehicules/${esc(s)}/">${esc(x.n)}</a></h3><div class="gv-tags">${tags}</div>${bas}</div></li>`;
  }

  function rendu() {
    if (!D) return;
    const e = etat(), sh = partage(), lecture = !!sh;
    $('[data-gv-shared]').hidden = !lecture;
    $$('[data-gv-tab]').forEach((b) => { b.hidden = lecture; b.setAttribute('aria-selected', b.dataset.gvTab === tab); });
    $('[data-gv-share]').hidden = lecture;
    const insts = e.own.filter((i) => BY[slugDe(i)]);
    let tot = 0, est = 0, sansVal = 0; for (const i of insts) { const v = valeur(i, e); if (v) { tot += v.v; if (v.est) est++; } else sansVal++; }
    const G = garages(e), places = G.reduce((n, g) => n + g.pl, 0), ranges = insts.filter((i) => e.info[i] && G.some((g) => g.id === e.info[i].g)).length;
    $('[data-gv-n]').textContent = lecture ? sh.length : insts.length;
    $('[data-gv-val]').textContent = lecture ? '–' : dol(tot);
    $('[data-gv-val-note]').textContent = lecture ? 'valeur non partagée' : sansVal ? `valeur notée (${sansVal} sans valeur)` : est ? `valeur notée (${est} d'après Randy)` : 'valeur notée';
    $('[data-gv-pl]').textContent = lecture ? '–' : `${Math.max(0, places - ranges)} / ${places}`;
    $('[data-gv-pl-note]').textContent = lecture ? 'non partagé' : places > 2 ? 'places libres' : 'places libres (coche tes garages)';
    $('[data-gv-w]').textContent = lecture ? '–' : e.want.size;
    const q = norm($('[data-gv-q]').value.trim()), ty = $('[data-gv-type]').value, ra = $('[data-gv-rar]').value, tri = $('[data-gv-tri]').value;
    const ok = (x) => x && (!q || norm(x.n).includes(q)) && (!ty || x.t === ty) && (!ra || (ra === 'u' ? x.u : x.g));
    let L;
    if (lecture) L = sh.map((s) => ({ x: BY[s] })).filter((o) => ok(o.x));
    else if (tab === 'own') { const rang = {}; L = insts.map((i) => { const s = slugDe(i); rang[s] = (rang[s] || 0) + 1; return { x: BY[s], i, r: rang[s] }; }).filter((o) => ok(o.x)); L.forEach((o) => { if (insts.filter((i) => slugDe(i) === o.x.s).length < 2) o.r = 0; }); }
    else L = (tab === 'want' ? [...e.want] : D.vehicules.map((x) => x.s)).map((s) => ({ x: BY[s] })).filter((o) => ok(o.x));
    const nomG = (o) => { const g = o.i && e.info[o.i] && e.info[o.i].g, y = g && [...PERSO, ...D.garages].find((z) => z.id === g); return y ? y.n : '￿'; };
    const vv = (o) => (o.i ? (valeur(o.i, e) || { v: -1 }).v : o.x.g || -1);
    L.sort(tri === '-v' ? (a, b) => vv(b) - vv(a) || a.x.n.localeCompare(b.x.n, 'fr') : tri === 'g' ? (a, b) => nomG(a).localeCompare(nomG(b), 'fr') || a.x.n.localeCompare(b.x.n, 'fr') : (a, b) => a.x.n.localeCompare(b.x.n, 'fr') || (a.r || 0) - (b.r || 0));
    const vide = $('[data-gv-vide]'), base = lecture ? sh.length : tab === 'own' ? insts.length : tab === 'want' ? e.want.size : 1;
    vide.hidden = L.length > 0;
    vide.textContent = base ? 'Aucun véhicule ne correspond aux filtres.' : tab === 'own' ? 'Ton garage est vide : ouvre l’onglet « Ajouter », ou utilise le bouton « Ajouter à mon garage » d’une fiche véhicule ou de la carte.' : 'Aucun véhicule recherché : dans « Ajouter », choisis « Je le cherche ».';
    $('[data-gv-list]').innerHTML = L.slice(0, lim).map((o) => carteHTML(o.x, e, lecture ? null : o.i, lecture, o.r)).join('');
    $('[data-gv-more]').hidden = L.length <= lim;
  }

  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) return;
    const li = t.closest('[data-s]'), s = li && li.dataset.s, inst = li && li.dataset.i, e = etat();
    if (t.dataset.gvTab) { tab = t.dataset.gvTab; lim = 60; rendu(); }
    else if (t.hasAttribute('data-gv-add') && s) { ajouter(s); toast('Ajouté à ton garage'); }
    else if (t.hasAttribute('data-gv-del') && inst) { retirer(inst); toast('Retiré de ton garage'); }
    else if (t.hasAttribute('data-gv-want') && s) modifier((a) => (e.want.has(s) ? sans(a, (x) => x === W + s) : [...a, W + s]));
    else if (t.hasAttribute('data-gv-more')) { lim += 60; rendu(); }
    else if (t.hasAttribute('data-gv-mine')) { history.replaceState(null, '', location.pathname); rendu(); }
    else if (t.hasAttribute('data-gv-share')) {
      const n = {}; e.own.filter((i) => BY[slugDe(i)]).forEach((i) => { const k = slugDe(i); n[k] = (n[k] || 0) + 1; });
      const k = Object.keys(n).sort(); if (!k.length) { toast('Ton garage est vide'); return; }
      const url = location.origin + location.pathname + '#v=' + k.map((s) => (n[s] > 1 ? `${s}*${n[s]}` : s)).join('.');
      if (navigator.share) navigator.share({ title: 'Mon garage GTA 6', url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Lien copié'), () => prompt('Copie ce lien :', url));
      else prompt('Copie ce lien :', url);
    }
  });
  root.addEventListener('change', (ev) => {
    const t = ev.target, li = t.closest('[data-i]'); if (!li) { if (t.matches('select')) { lim = 60; rendu(); } return; }
    const inst = li.dataset.i, e = etat(), i = e.info[inst] || {};
    if (t.matches('[data-gv-g]')) {
      const g = garages(e).find((y) => y.id === t.value);
      if (g && occupe(e, g.id, inst) >= g.pl) { toast(`${g.n} est complet`); rendu(); return; } // capacité réelle, même si un autre onglet a changé entre-temps
      details(inst, t.value, i.v);
    } else if (t.matches('[data-gv-v]')) details(inst, i.g, t.value === '' ? null : +t.value);
  });
  $('[data-gv-q]').addEventListener('input', () => { lim = 60; rendu(); });
  window.addEventListener('hashchange', rendu);
  window.addEventListener('storage', (ev) => { if (ev.key === KEY) rendu(); }); // autre onglet
  document.addEventListener('lg:remote', () => { compacter(); rendu(); }); // données arrivées du compte
  fetch(R + 'data/garage-vehicules.json').then((r) => r.json()).then((d) => { D = d; d.vehicules.forEach((x) => (BY[x.s] = x)); compacter(); rendu(); })
    .catch(() => { const v = $('[data-gv-vide]'); v.hidden = false; v.textContent = 'Impossible de charger la liste des véhicules. Vérifie ta connexion puis recharge la page.'; });
})();
