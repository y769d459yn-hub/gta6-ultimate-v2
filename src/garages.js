/* GTA 6 Facile — comparateur des garages (fiche encyclopedie/garages/) : filtres, budget, tri, garages possédés et progression du trophée.
   Possédé = « possede:<id du repère> » dans lg:carte-trouves (liste déjà synchronisée avec le compte) ; visité = l'id seul, coché sur la carte. */
(() => {
  'use strict';
  const page = document.querySelector('[data-gar]'); if (!page) return;
  const KEY = 'lg:carte-trouves', KR = 'lg:garages-reduc', P = 'possede:';
  const lire = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const ecrire = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* mode privé */ } };
  const $ = (s) => page.querySelector(s), $$ = (s) => [...page.querySelectorAll(s)];
  const items = $$('[data-gar-item]'), list = $('[data-gar-list]'), ordre = [...items];
  const red = $('[data-gar-red]'), cash = $('[data-gar-cash]'), apres = $('[data-gar-apres]'), budget = $('[data-gar-budget]');
  const sect = $('[data-gar-sect]'), places = $('[data-gar-places]'), tri = $('[data-gar-tri]'), masq = $('[data-gar-masq]');
  const fmt = (n) => n.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' $';
  const total = Number(page.dataset.total);
  const prixDe = (li) => Number(red.checked ? li.dataset.prixr : li.dataset.prix) || 0;
  let type = '';
  try { red.checked = localStorage.getItem(KR) === '1'; } catch (e) { /* */ }

  function maj() {
    const t = lire(), c = Number(cash.value) || 0;
    let n = 0, reste = 0, vis = 0;
    items.forEach((li) => {
      const id = li.dataset.id, a = t.has(P + id), b = li.querySelector('[data-gar-own]'), vu = li.querySelector('[data-gar-vu]');
      if (b) b.setAttribute('aria-pressed', a);
      li.classList.toggle('is-own', a);
      if (vu) vu.hidden = !t.has(id);
      const achat = li.dataset.type === 'achat';
      if (achat) { if (a) n++; else reste += prixDe(li); }
      const v = (!type || li.dataset.type === type) && (!sect.value || li.dataset.secteur === sect.value) && Number(li.dataset.places) >= Number(places.value)
        && !(masq.checked && a) && !(budget.checked && (li.dataset.type === 'nc' || (achat && !a && prixDe(li) > c)));
      li.hidden = !v; if (v) vis++;
    });
    $('[data-gar-n]').textContent = n;
    $('[data-gar-bar]').style.width = (100 * n / total) + '%';
    $('[data-gar-trophee]').hidden = n !== total;
    $('[data-gar-reste]').textContent = n === total ? 'rien, tout est acheté' : fmt(reste);
    apres.hidden = !cash.value || n === total;
    if (!apres.hidden) apres.textContent = c >= reste ? `Il te restera ${fmt(c - reste)} après tous les achats.` : `Il te manque ${fmt(reste - c)} pour tout acheter.`;
    $('[data-gar-vide]').hidden = !!vis;
  }
  function trier() {
    const k = tri.value, s = [...ordre];
    // les garages gratuits ou inconnus (prix 0) vont en fin de liste dans les deux tris par prix
    const px = (li) => Number(li.dataset.prix) || 0;
    if (k === 'prix') s.sort((a, b) => (px(a) || Infinity) - (px(b) || Infinity));
    if (k === '-prix') s.sort((a, b) => px(b) - px(a));
    if (k === '-places') s.sort((a, b) => Number(b.dataset.places) - Number(a.dataset.places));
    s.forEach((li) => list.appendChild(li));
  }
  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gar-own]');
    if (b) { const id = P + b.closest('[data-gar-item]').dataset.id, t = lire(); if (t.has(id)) t.delete(id); else t.add(id); ecrire(t); maj(); return; }
    const c = e.target.closest('[data-gar-type]');
    if (c) { type = c.dataset.garType; $$('[data-gar-type]').forEach((x) => x.setAttribute('aria-pressed', x === c)); maj(); }
  });
  red.addEventListener('change', () => { try { localStorage.setItem(KR, red.checked ? '1' : '0'); } catch (e) { /* */ } maj(); });
  [sect, places, masq, budget].forEach((x) => x.addEventListener('change', maj));
  cash.addEventListener('input', maj);
  tri.addEventListener('change', () => { trier(); maj(); });
  document.addEventListener('lg:remote', maj);
  maj();
})();
