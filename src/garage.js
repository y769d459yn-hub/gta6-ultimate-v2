/* GTA 6 Facile — Mon garage : véhicules possédés, recherchés, rangement et valeur.
   Stockage dans lg:carte-trouves (synchronisée avec le compte, ignorée par la carte) :
   « possede:veh:<slug> », « possede:vsouhait:<slug> », « possede:vinfo:<slug>|<garage>|<valeur>|<horodatage> » (la plus récente compte).
   Garages possédés : « possede:<id du repère> » (page Garages). Partage : #v=slug.slug… (aucune donnée personnelle). */
(() => {
  const root = document.querySelector('[data-gv]'); if (!root) return;
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const R = document.body.dataset.root || '../';
  const KEY = 'lg:carte-trouves', P = 'possede:veh:', W = 'possede:vsouhait:', I = 'possede:vinfo:';
  const lire = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const ecrire = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} };
  const dol = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ')} $`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let D = null, BY = {}, tab = 'own', lim = 60;
  const partage = () => { const m = location.hash.match(/^#v=([a-z0-9.-]+)$/); return m ? new Set(m[1].split('.').filter((s) => BY[s])) : null; };

  function etat() {
    const a = lire(), own = new Set(), want = new Set(), info = {}, gar = new Set();
    for (const x of a) {
      if (typeof x !== 'string') continue;
      if (x.startsWith(P)) own.add(x.slice(P.length));
      else if (x.startsWith(W)) want.add(x.slice(W.length));
      else if (x.startsWith(I)) { const [s, g, v, t] = x.slice(I.length).split('|'); if (!info[s] || +t > info[s].t) info[s] = { g: g || '', v: v === '' || v == null ? null : +v, t: +t || 0 }; }
      else if (x.startsWith('possede:') && !x.startsWith('possede:arme:')) gar.add(x.slice(8));
    }
    return { a, own, want, info, gar };
  }
  const valeur = (s, e) => { const i = e.info[s]; return i && i.v != null ? { v: i.v, est: false } : BY[s] && BY[s].g ? { v: BY[s].g, est: true } : null; };
  function modifier(fn) { const e = etat(); ecrire(fn(e.a.slice(), e)); rendu(); }
  const sans = (a, pref) => a.filter((x) => !(typeof x === 'string' && x.startsWith(pref)));
  function basculer(pref, s, on) { modifier((a) => { a = sans(a, pref + s); if (pref === P && !on) a = sans(a, I + s + '|'); if (on) a.push(pref + s); if (pref === P && on) a = sans(a, W + s); return a; }); }
  function info(s, g, v) { modifier((a) => { a = sans(a, I + s + '|'); a.push(`${I}${s}|${g || ''}|${v == null || v === '' || isNaN(v) ? '' : Math.max(0, Math.round(v))}|${Date.now()}`); return a; }); }

  function carte(x, e, lecture) {
    const own = e.own.has(x.s), want = e.want.has(x.s), i = e.info[x.s] || {}, val = valeur(x.s, e);
    const tags = [`<span>${esc(D.types[x.t] || 'Autres')}${x.c && norm(x.c) !== norm(D.types[x.t] || '') ? ' · ' + esc(x.c) : ''}</span>`, x.u ? '<span class="t-u">Emplacement unique connu</span>' : '', x.g ? `<span class="t-g">Randy : ${dol(x.g)}</span>` : ''].join('');
    const img = x.im ? `<img src="${R}${esc(x.im)}" alt="" loading="lazy" decoding="async">` : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 13l2-5a2 2 0 012-1h10a2 2 0 012 1l2 5v5h-2a2 2 0 01-4 0H9a2 2 0 01-4 0H3z"/></svg>';
    let bas = '';
    if (!lecture && tab === 'own') {
      const opts = ['<option value="">Non rangé</option>', ...D.garages.filter((g) => e.gar.has(g.id) || g.id === i.g).map((g) => `<option value="${esc(g.id)}"${g.id === i.g ? ' selected' : ''}>${esc(g.n)}</option>`)].join('');
      bas = `<div class="gv-row"><label>Garage<select data-gv-g>${opts}</select></label><label>Valeur ($)<input type="number" inputmode="numeric" min="0" step="100" data-gv-v value="${i.v != null ? i.v : ''}" placeholder="${val && val.est ? val.v : 'scan WAiNK'}"></label></div>
      <div class="gv-btns"><button type="button" class="btn btn--ghost" data-gv-own aria-pressed="true">Retirer</button></div>`;
    } else if (!lecture) {
      bas = `<div class="gv-btns"><button type="button" class="btn btn--ghost" data-gv-own aria-pressed="${own}">${own ? 'Dans mon garage' : 'Je l’ai'}</button>${own ? '' : `<button type="button" class="btn btn--ghost" data-gv-want aria-pressed="${want}">${want ? 'Recherché' : 'Je le cherche'}</button>`}</div>`;
    }
    return `<li class="gv-it${own && !lecture ? ' is-own' : ''}" data-s="${esc(x.s)}"><div class="gv-img">${img}</div><div class="gv-body"><h3 class="gv-n"><a href="${R}vehicules/${esc(x.s)}/">${esc(x.n)}</a></h3><div class="gv-tags">${tags}</div>${bas}</div></li>`;
  }

  function rendu() {
    if (!D) return;
    const e = etat(), sh = partage(), lecture = !!sh;
    $('[data-gv-shared]').hidden = !lecture;
    $$('[data-gv-tab]').forEach((b) => { b.hidden = lecture; b.setAttribute('aria-selected', b.dataset.gvTab === tab); });
    $('[data-gv-share]').hidden = lecture;
    const mine = new Set([...(lecture ? sh : e.own)].filter((s) => BY[s])); // un modèle sans fiche du catalogue n'est pas compté
    let tot = 0, est = 0, sansVal = 0; for (const s of mine) { const v = lecture ? null : valeur(s, e); if (v) { tot += v.v; if (v.est) est++; } else sansVal++; }
    $('[data-gv-n]').textContent = mine.size;
    $('[data-gv-val]').textContent = lecture ? '–' : dol(tot);
    $('[data-gv-val-note]').textContent = lecture ? 'valeur non partagée' : sansVal ? `valeur notée (${sansVal} sans valeur)` : est ? `valeur notée (${est} d'après Randy)` : 'valeur notée';
    const places = D.garages.filter((g) => e.gar.has(g.id)).reduce((n, g) => n + g.pl, 0), ranges = [...e.own].filter((s) => e.info[s] && e.info[s].g).length;
    $('[data-gv-pl]').textContent = lecture ? '–' : places ? `${Math.max(0, places - ranges)} / ${places}` : '0';
    $('[data-gv-pl-note]').textContent = lecture ? 'non partagé' : places ? 'places libres' : 'aucun garage coché';
    $('[data-gv-w]').textContent = lecture ? '–' : e.want.size;
    const q = norm($('[data-gv-q]').value.trim()), ty = $('[data-gv-type]').value, ra = $('[data-gv-rar]').value, tri = $('[data-gv-tri]').value;
    const base = lecture ? [...sh] : tab === 'own' ? [...e.own] : tab === 'want' ? [...e.want] : D.vehicules.map((x) => x.s);
    let L = base.map((s) => BY[s]).filter(Boolean).filter((x) => (!q || norm(x.n).includes(q)) && (!ty || x.t === ty) && (!ra || (ra === 'u' ? x.u : x.g)));
    const nomG = (s) => { const g = e.info[s] && e.info[s].g; const o = g && D.garages.find((y) => y.id === g); return o ? o.n : '￿'; };
    L.sort(tri === '-v' ? (a, b) => ((valeur(b.s, e) || { v: -1 }).v - (valeur(a.s, e) || { v: -1 }).v) || a.n.localeCompare(b.n, 'fr') : tri === 'g' ? (a, b) => nomG(a.s).localeCompare(nomG(b.s), 'fr') || a.n.localeCompare(b.n, 'fr') : (a, b) => a.n.localeCompare(b.n, 'fr'));
    const vide = $('[data-gv-vide]');
    vide.hidden = L.length > 0;
    vide.textContent = base.length ? 'Aucun véhicule ne correspond aux filtres.' : tab === 'own' ? 'Ton garage est vide : ouvre l’onglet « Ajouter », ou utilise le bouton « Ajouter à mon garage » d’une fiche véhicule ou de la carte.' : 'Aucun véhicule recherché : dans « Ajouter », choisis « Je le cherche ».';
    $('[data-gv-list]').innerHTML = L.slice(0, lim).map((x) => carte(x, e, lecture)).join('');
    $('[data-gv-more]').hidden = L.length <= lim;
  }

  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) return;
    const li = t.closest('[data-s]'), s = li && li.dataset.s, e = etat();
    if (t.dataset.gvTab) { tab = t.dataset.gvTab; lim = 60; rendu(); }
    else if (t.hasAttribute('data-gv-own') && s) { const on = tab !== 'own' && !e.own.has(s); basculer(P, s, on); window.LG && LG.toast && LG.toast(on ? 'Ajouté à ton garage' : 'Retiré de ton garage', 'check'); }
    else if (t.hasAttribute('data-gv-want') && s) basculer(W, s, !e.want.has(s));
    else if (t.hasAttribute('data-gv-more')) { lim += 60; rendu(); }
    else if (t.hasAttribute('data-gv-mine')) { history.replaceState(null, '', location.pathname); rendu(); }
    else if (t.hasAttribute('data-gv-share')) {
      const own = [...e.own].sort(); if (!own.length) { window.LG && LG.toast && LG.toast('Ton garage est vide'); return; }
      const url = location.origin + location.pathname + '#v=' + own.join('.');
      if (navigator.share) navigator.share({ title: 'Mon garage GTA 6', url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => window.LG && LG.toast && LG.toast('Lien copié', 'check'));
    }
  });
  root.addEventListener('change', (ev) => {
    const t = ev.target, li = t.closest('[data-s]'); if (!li) { if (t.matches('select')) { lim = 60; rendu(); } return; }
    const s = li.dataset.s, i = etat().info[s] || {};
    if (t.matches('[data-gv-g]')) info(s, t.value, i.v);
    else if (t.matches('[data-gv-v]')) info(s, i.g, t.value === '' ? null : +t.value);
  });
  $('[data-gv-q]').addEventListener('input', () => { lim = 60; rendu(); });
  window.addEventListener('hashchange', rendu);
  document.addEventListener('lg:remote', rendu);
  fetch(R + 'data/garage-vehicules.json').then((r) => r.json()).then((d) => { D = d; d.vehicules.forEach((x) => (BY[x.s] = x)); if (partage()) tab = 'own'; rendu(); }).catch(() => { $('[data-gv-vide]').hidden = false; $('[data-gv-vide]').textContent = 'Impossible de charger la liste des véhicules.'; });
})();
