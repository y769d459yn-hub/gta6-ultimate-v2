/* GTA 6 Facile — choix du receleur selon le chapitre et le type de butin (données : data/receleurs.json). */
(() => {
  'use strict';
  const box = document.querySelector('[data-rc]'); if (!box) return;
  const L = JSON.parse(box.dataset.rc), N = JSON.parse(box.dataset.niveaux);
  const ch = box.querySelector('[data-rc-ch]'), bt = box.querySelector('[data-rc-b]'), out = box.querySelector('[data-rc-res]');
  const root = document.body.dataset.root || '../../';
  try { const v = JSON.parse(localStorage.getItem('lg:receleur') || '{}'); if (v.ch) ch.value = v.ch; if (v.b) bt.value = v.b; } catch (e) { /* */ }
  function maj() {
    const c = Number(ch.value), b = bt.value;
    try { localStorage.setItem('lg:receleur', JSON.stringify({ ch: ch.value, b })); } catch (e) { /* */ }
    const dispo = L.filter((r) => r.d <= c && (r.f == null || r.f >= c));
    out.textContent = '';
    if (!dispo.length) { out.textContent = 'Aucun receleur connu à ce chapitre.'; return; }
    const max = Math.max(...dispo.map((r) => r.t[b])), best = dispo.filter((r) => r.t[b] === max);
    out.append(`Au chapitre ${c}, va chez ${best.map((r) => r.n).join(' ou ')} : rachat « ${N[max]} »${dispo.length > best.length ? `, le meilleur des ${dispo.length} receleurs disponibles` : ''}${best.some((r) => r.a) ? ' (niveau relevé par une seule source, à confirmer)' : ''}. `);
    best.filter((r) => r.c).forEach((r) => { const a = document.createElement('a'); a.href = `${root}carte/?focus=${r.c}`; a.textContent = `Voir ${r.n} sur la carte`; out.append(a, ' '); });
  }
  ch.addEventListener('change', maj); bt.addEventListener('change', maj); maj();
})();
