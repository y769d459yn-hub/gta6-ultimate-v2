/* GTA 6 Facile — armes : catalogue (recherche, familles, budget, tris, comparateur) et fiches (« Je l'ai »).
   Obtenue = « possede:arme:<id> » dans lg:carte-trouves (liste synchronisée avec le compte et l'appli ; la carte l'ignore).
   Les variantes uniques utilisent le même préfixe avec leur propre identifiant. */
(() => {
  'use strict';
  const page = document.querySelector('[data-ar]'); if (!page) return;
  const KEY = 'lg:carte-trouves', P = 'possede:arme:';
  const lire = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const ecrire = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* mode privé */ } };
  const norm = (window.LG && window.LG.norm) || ((s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim());
  const $ = (s) => page.querySelector(s), $$ = (s) => [...page.querySelectorAll(s)];
  const idDe = (b) => b.dataset.ownId || (b.closest('[data-ar-item]') || {}).dataset?.id;

  // ---------- « Je l'ai » (catalogue et fiches) ----------
  function majOwn() {
    const t = lire();
    $$('[data-ar-own]').forEach((b) => { const id = idDe(b); if (!id) return; const a = t.has(P + id); b.setAttribute('aria-pressed', a); const it = b.closest('[data-ar-item]'); if (it) it.classList.toggle('is-own', a); });
    return t;
  }
  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ar-own]'); if (!b) return;
    const id = idDe(b); if (!id) return;
    const t = lire(); if (t.has(P + id)) t.delete(P + id); else t.add(P + id); ecrire(t);
    if (window.LG && window.LG.toast) window.LG.toast(t.has(P + id) ? 'Ajoutée à ta collection' : 'Retirée de ta collection', 'check');
    maj();
  });

  const list = $('[data-ar-list]');
  if (!list) { var maj = majOwn; document.addEventListener('lg:remote', maj); maj(); return; }

  // ---------- catalogue ----------
  const items = [...list.querySelectorAll('[data-ar-item]')], ordre = [...items], total = Number(page.dataset.total), totalV = Number(page.dataset.totalV || 0);
  const vItems = $$('[data-ar-item][data-v]');
  const q = $('[data-ar-q]'), budget = $('[data-ar-budget]'), tri = $('[data-ar-tri]'), masq = $('[data-ar-masq]'), conf = $('[data-ar-conf]'), cent = $('[data-ar-cent]');
  let fam = '', visN = 0, res = null;
  const nFiltres = () => [masq.checked, conf.checked, cent.checked, budget.value !== ''].filter(Boolean).length;
  function maj() {
    const t = majOwn(), mots = norm(q.value).split(' ').filter(Boolean), b = budget.value === '' ? Infinity : Number(budget.value);
    let vis = 0; const nS = new Set(); // complément 7-9 (9) : compteur par identifiant logique (un modèle compté une fois)
    items.forEach((li) => {
      const a = t.has(P + li.dataset.id), px = Number(li.dataset.prix);
      if (a && li.dataset.conf === '1') nS.add(li.dataset.id);
      const v = (!fam || li.dataset.fam === fam) && mots.every((w) => li.dataset.text.includes(w)) && !(masq.checked && a) && !(conf.checked && li.dataset.conf !== '1') && !(cent.checked && li.dataset.cent !== '1') && !(b !== Infinity && (!px || px > b));
      li.hidden = !v; if (v) vis++;
    });
    const n = nS.size, nv = new Set(vItems.map((li) => li.dataset.id).filter((id) => t.has(P + id))).size;
    $('[data-ar-n]').textContent = n; $('[data-ar-nv]').textContent = nv;
    $('[data-ar-bar]').style.width = (100 * (n + nv) / (total + totalV)) + '%';
    $('[data-ar-vide]').hidden = !!vis; visN = vis;
    if (res) res.firstChild.textContent = `${vis} arme${vis > 1 ? 's' : ''}`;
    const vf = $('[data-ar-vf]'), vq = $('[data-ar-vq]'); if (vf) vf.hidden = !nFiltres(); if (vq) vq.hidden = !q.value.trim();
  }
  function trier() {
    const k = tri.value, s = [...ordre], px = (li) => Number(li.dataset.prix), st = (li, i) => (li.dataset.st ? Number(li.dataset.st.split(',')[i]) : -1);
    if (k === 'prix') s.sort((a, b) => (px(a) || Infinity) - (px(b) || Infinity));
    if (k === '-prix') s.sort((a, b) => px(b) - px(a));
    if (/^st\d$/.test(k)) s.sort((a, b) => st(b, +k[2]) - st(a, +k[2]));
    if (k === 'uniq') s.sort((a, b) => Number(b.dataset.uniq) - Number(a.dataset.uniq));
    if (k === 'nom') s.sort((a, b) => a.querySelector('.ar-n').textContent.localeCompare(b.querySelector('.ar-n').textContent, 'fr'));
    s.forEach((li) => list.appendChild(li));
  }
  page.addEventListener('click', (e) => {
    const c = e.target.closest('[data-ar-fam]');
    if (c) { fam = c.dataset.arFam; $$('[data-ar-fam]').forEach((x) => x.setAttribute('aria-pressed', x === c)); maj(); }
  });
  q.addEventListener('input', maj); budget.addEventListener('input', maj);
  [masq, conf, cent].forEach((x) => x.addEventListener('change', maj));
  tri.addEventListener('change', () => { trier(); maj(); });

  // ---------- comparateur (2 à 4 armes ; état dans ?comparer=a,b sans recharger la page) ----------
  let DATA = {}; try { DATA = JSON.parse($('[data-cmp-data]').textContent); } catch (e) { /* */ }
  const out = $('[data-cmp-out]'), aide = $('[data-cmp-aide]'), MAX = 4, LIB = ['Dégâts', 'Précision', 'Maniabilité', 'Portée'];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => n.toLocaleString('fr-FR') + ' $';
  let sel = [];
  try { sel = (new URLSearchParams(location.search).get('comparer') || '').split(',').filter((id) => DATA[id]).slice(0, MAX); } catch (e) { /* */ }
  function rendre() {
    $$('[data-ar-cmp]').forEach((c) => { c.checked = sel.includes(c.value); c.disabled = !c.checked && sel.length >= MAX; });
    try { const u = new URL(location.href); if (sel.length) u.searchParams.set('comparer', sel.join(',')); else u.searchParams.delete('comparer'); history.replaceState(null, '', u); } catch (e) { /* */ }
    if (sel.length < 2) { out.hidden = true; aide.hidden = false; aide.textContent = sel.length ? `${DATA[sel[0]].n} sélectionnée : coche au moins une autre arme.` : 'Coche « Comparer » sur deux à quatre armes de la liste pour afficher leurs prix, chargeurs et statistiques côte à côte.'; return; }
    aide.hidden = true; out.hidden = false;
    const L = sel.map((id) => DATA[id]), best = (f) => { const v = L.map(f).filter((x) => x != null); return v.length > 1 ? Math.max(...v) : null; };
    const ligne = (lib, f, aff, mieux) => `<tr><th scope="row">${lib}</th>${L.map((w) => { const v = f(w); const m = mieux != null && v === mieux; return `<td${m ? ' class="is-best"' : ''}>${v == null ? '<span class="muted">–</span>' : aff(v)}</td>`; }).join('')}</tr>`;
    const minPrix = (() => { const v = L.map((w) => w.p).filter(Boolean); return v.length > 1 ? Math.min(...v) : null; })();
    out.innerHTML = `<div class="ar-cmp-scroll"><table><thead><tr><th></th>${L.map((w, i) => `<th scope="col">${w.ph ? `<img src="${esc(relPh(w.ph))}" alt="" width="160" height="80" loading="lazy">` : ''}${w.u ? `<a href="${esc(relU(w.u))}">${esc(w.n)}</a>` : esc(w.n)}<button type="button" class="ar-cmp-x" data-cmp-x="${esc(sel[i])}" aria-label="Retirer ${esc(w.n)}">×</button></th>`).join('')}</tr></thead><tbody>
      ${ligne('Famille', (w) => w.f, esc)}
      ${ligne('Prix', (w) => w.p, fmt, minPrix)}
      ${ligne('Chargeur', (w) => w.c, (v) => v + ' munitions', best((w) => w.c))}
      ${LIB.map((l, i) => ligne(l, (w) => (w.s ? w.s[i] : null), (v) => `<span class="ar-cmp-b" style="--v:${v * 10}%"></span>${v}`, best((w) => (w.s ? w.s[i] : null)))).join('')}
      ${ligne('Fabricant', (w) => w.fb, esc)}
      ${ligne('Personnalisation', (w) => w.m, (v) => ({ oui: 'Accessoires et peintures', non: 'Aucune', peinture: 'Peinture' }[v] || v))}
    </tbody></table></div><p class="muted small">En surbrillance : la meilleure valeur (prix le plus bas). Les statistiques manquantes ne sont pas encore relevées.</p>`;
  }
  const base = new URL('.', location.href).href;
  const relPh = (ph) => new URL('../' + ph, base).href, relU = (u) => new URL('../' + u, base).href;
  page.addEventListener('change', (e) => {
    const c = e.target.closest('[data-ar-cmp]'); if (!c) return;
    sel = c.checked ? [...sel, c.value].slice(0, MAX) : sel.filter((x) => x !== c.value); rendre();
  });
  page.addEventListener('click', (e) => { const x = e.target.closest('[data-cmp-x]'); if (x) { sel = sel.filter((id) => id !== x.dataset.cmpX); rendre(); } });
  if (out) rendre();
  if (sel.length > 1 && location.hash === '#comparateur') setTimeout(() => document.getElementById('comparateur').scrollIntoView(), 50);

  // ---------- lots 8-9 : socle commun (grille/galerie, panneau de filtres, favoris, nombre de résultats et tri) ----------
  const sel8 = $('.ar-sel'), chips = $('.ar-chips');
  if (window.GFCat && sel8 && chips) {
    res = document.createElement('p'); res.className = 'count-line gfc-res'; res.innerHTML = '<span aria-live="polite"></span>';
    const lt = tri.closest('label'); lt.classList.add('gfc-tri'); lt.firstChild.textContent = ''; lt.insertAdjacentHTML('afterbegin', '<span class="sr-only">Trier</span>'); res.appendChild(lt);
    chips.closest('.ar-filtres').after(res);
    const vide = $('[data-ar-vide]'); vide.insertAdjacentHTML('beforeend', ' <button class="lnk" type="button" data-ar-vf>Effacer les filtres</button> <button class="lnk" type="button" data-ar-vq>Effacer la recherche</button>');
    const socle = window.GFCat({ root: page, rub: 'armes', cartes: () => items, champ: q.closest('label') || q, controles: sel8,
      fav: (li) => { const a = li.querySelector('.ar-n a'); return { id: li.dataset.id, type: 'arme', t: li.querySelector('.ar-n').textContent.trim(), u: a ? `armes/${li.dataset.id}/` : 'armes/', i: 'gun', c: '#ff6b3d' }; },
      compte: () => visN, actifs: nFiltres,
      instantane: () => ({ b: budget.value, m: masq.checked, c: conf.checked, k: cent.checked }),
      restaurer: (x) => { budget.value = x.b; masq.checked = x.m; conf.checked = x.c; cent.checked = x.k; maj(); },
      vider: () => { budget.value = ''; masq.checked = conf.checked = cent.checked = false; maj(); },
      // recherche, famille et tri ne sont pas dans l'adresse : conservés par le socle pour le retour depuis une fiche
      etat: () => ({ q: q.value, fam, tri: tri.value }),
      remettre: (x) => { q.value = x.q || ''; if ([...tri.options].some((o) => o.value === x.tri)) tri.value = x.tri; const c = $$('[data-ar-fam]').find((y) => y.dataset.arFam === (x.fam || '')); if (c) { fam = c.dataset.arFam; $$('[data-ar-fam]').forEach((y) => y.setAttribute('aria-pressed', y === c)); } trier(); maj(); } });
    vide.querySelector('[data-ar-vf]').addEventListener('click', () => { budget.value = ''; masq.checked = conf.checked = cent.checked = false; fam = ''; $$('[data-ar-fam]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.arFam === '')); maj(); socle.majBouton(); });
    vide.querySelector('[data-ar-vq]').addEventListener('click', () => { q.value = ''; maj(); q.focus(); });
  }
  document.addEventListener('lg:remote', maj);
  maj();
})();
