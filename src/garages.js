/* GTA 6 Facile — garages : filtres, garages possédés (même liste que la carte, lg:carte-trouves, synchronisée avec le compte),
   progression vers le trophée des 8 garages à vendre et budget restant (prix normal ou réduit). */
(() => {
  'use strict';
  const page = document.querySelector('[data-gar]'); if (!page) return;
  const KEY = 'lg:carte-trouves', KR = 'lg:garages-reduc';
  const lire = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const ecrire = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* mode privé */ } };
  const $ = (s) => page.querySelector(s), $$ = (s) => [...page.querySelectorAll(s)];
  const items = $$('[data-gar-item]'), list = $('[data-gar-list]'), ordre = [...items];
  const red = $('[data-gar-red]'), cash = $('[data-gar-cash]'), apres = $('[data-gar-apres]');
  const sect = $('[data-gar-sect]'), places = $('[data-gar-places]'), tri = $('[data-gar-tri]'), masq = $('[data-gar-masq]');
  const fmt = (n) => n.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' $';
  const total = Number(page.dataset.total);
  let type = '';
  try { red.checked = localStorage.getItem(KR) === '1'; } catch (e) { /* */ }

  function maj() {
    const t = lire(), r = red.checked;
    let n = 0, reste = 0, vis = 0;
    items.forEach((li) => {
      const a = t.has(li.dataset.id), b = li.querySelector('[data-gar-own]');
      b.setAttribute('aria-pressed', a);
      li.classList.toggle('is-own', a);
      if (li.dataset.type === 'achat') { if (a) n++; else reste += Number(r ? li.dataset.prixr : li.dataset.prix); }
      const v = (!type || li.dataset.type === type) && (!sect.value || li.dataset.secteur === sect.value) && Number(li.dataset.places) >= Number(places.value) && !(masq.checked && a);
      li.hidden = !v; if (v) vis++;
    });
    $('[data-gar-n]').textContent = n;
    $('[data-gar-bar]').style.width = (100 * n / total) + '%';
    $('[data-gar-reste]').textContent = n === total ? 'rien, tout est acheté' : fmt(reste);
    const c = Number(cash.value);
    apres.hidden = !cash.value || n === total;
    if (!apres.hidden) apres.textContent = c >= reste ? `Il te restera ${fmt(c - reste)} après tous les achats.` : `Il te manque ${fmt(reste - c)}.`;
    $('[data-gar-vide]').hidden = !!vis;
  }
  function trier() {
    const k = tri.value, s = [...ordre];
    if (k === 'prix') s.sort((a, b) => (Number(a.dataset.prix) || 0) - (Number(b.dataset.prix) || 0));
    if (k === '-places') s.sort((a, b) => Number(b.dataset.places) - Number(a.dataset.places));
    s.forEach((li) => list.appendChild(li));
  }
  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gar-own]');
    if (b) { const id = b.closest('[data-gar-item]').dataset.id, t = lire(); if (t.has(id)) t.delete(id); else t.add(id); ecrire(t); maj(); return; }
    const c = e.target.closest('[data-gar-type]');
    if (c) { type = c.dataset.garType; $$('[data-gar-type]').forEach((x) => x.setAttribute('aria-pressed', x === c)); maj(); }
  });
  red.addEventListener('change', () => { try { localStorage.setItem(KR, red.checked ? '1' : '0'); } catch (e) { /* */ } maj(); });
  [sect, places, masq].forEach((x) => x.addEventListener('change', maj));
  cash.addEventListener('input', maj);
  tri.addEventListener('change', () => { trier(); maj(); });
  document.addEventListener('lg:remote', maj);
  maj();
})();
