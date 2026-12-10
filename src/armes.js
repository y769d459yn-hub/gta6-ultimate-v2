/* GTA 6 Facile — catalogue des armes : recherche, familles, budget, tri, armes obtenues.
   Obtenue = « possede:arme:<id> » dans lg:carte-trouves (liste déjà synchronisée avec le compte ; la carte l'ignore). */
(() => {
  'use strict';
  const page = document.querySelector('[data-ar]'); if (!page) return;
  const KEY = 'lg:carte-trouves', P = 'possede:arme:';
  const lire = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const ecrire = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* mode privé */ } };
  const norm = (window.LG && window.LG.norm) || ((s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim());
  const $ = (s) => page.querySelector(s), $$ = (s) => [...page.querySelectorAll(s)];
  const items = $$('[data-ar-item]'), list = $('[data-ar-list]'), ordre = [...items], total = Number(page.dataset.total);
  const q = $('[data-ar-q]'), budget = $('[data-ar-budget]'), tri = $('[data-ar-tri]'), masq = $('[data-ar-masq]'), conf = $('[data-ar-conf]');
  let fam = '';
  function maj() {
    const t = lire(), mots = norm(q.value).split(' ').filter(Boolean), b = budget.value === '' ? Infinity : Number(budget.value);
    let n = 0, vis = 0;
    items.forEach((li) => {
      const a = t.has(P + li.dataset.id), px = Number(li.dataset.prix);
      li.querySelector('[data-ar-own]').setAttribute('aria-pressed', a); li.classList.toggle('is-own', a);
      if (a && li.dataset.conf === '1') n++;
      const v = (!fam || li.dataset.fam === fam) && mots.every((w) => li.dataset.text.includes(w)) && !(masq.checked && a) && !(conf.checked && li.dataset.conf !== '1') && !(b !== Infinity && (!px || px > b));
      li.hidden = !v; if (v) vis++;
    });
    $('[data-ar-n]').textContent = n; $('[data-ar-bar]').style.width = (100 * n / total) + '%';
    $('[data-ar-vide]').hidden = !!vis;
  }
  function trier() {
    const k = tri.value, s = [...ordre], px = (li) => Number(li.dataset.prix);
    if (k === 'prix') s.sort((a, b) => (px(a) || Infinity) - (px(b) || Infinity));
    if (k === '-prix') s.sort((a, b) => px(b) - px(a));
    s.forEach((li) => list.appendChild(li));
  }
  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ar-own]');
    if (b) { const id = P + b.closest('[data-ar-item]').dataset.id, t = lire(); if (t.has(id)) t.delete(id); else t.add(id); ecrire(t); maj(); return; }
    const c = e.target.closest('[data-ar-fam]');
    if (c) { fam = c.dataset.arFam; $$('[data-ar-fam]').forEach((x) => x.setAttribute('aria-pressed', x === c)); maj(); }
  });
  q.addEventListener('input', maj); budget.addEventListener('input', maj);
  [masq, conf].forEach((x) => x.addEventListener('change', maj));
  tri.addEventListener('change', () => { trier(); maj(); });
  document.addEventListener('lg:remote', maj);
  maj();
})();
