/* GTA 6 Facile — objets à collectionner : cases « trouvé » (même liste que la carte, lg:carte-trouves, synchronisée avec le compte),
   progression, recherche dans la page et « masquer les objets trouvés ». */
(() => {
  'use strict';
  const KEY = 'lg:carte-trouves';
  const lire = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const ecrire = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* mode privé */ } };
  const norm = (window.LG && window.LG.norm) || ((s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim());

  // page d'accueil des objets : « x / y trouvés » sur chaque type
  const index = document.querySelector('[data-col-index]');
  if (index) {
    const maj = () => {
      const t = lire();
      index.querySelectorAll('[data-col-type]').forEach((a) => {
        const ids = a.dataset.colType.split(' '); const n = ids.filter((i) => i.split('|').some((x) => t.has(x))).length;
        const s = a.querySelector('[data-col-compte]'); s.textContent = n ? `${n} / ${ids.length} trouvés` : `${ids.length} emplacements`;
      });
    };
    maj(); document.addEventListener('lg:remote', maj);
    return;
  }

  const box = document.querySelector('[data-col]'); if (!box) return;
  const items = [...box.querySelectorAll('.col-it')];
  const zones = [...box.querySelectorAll('[data-col-z]')];
  const q = box.querySelector('[data-search]'), cacher = box.querySelector('[data-col-cacher]');
  const nEl = box.querySelector('[data-col-n]'), bar = box.querySelector('[data-col-bar]'), vide = box.querySelector('[data-col-vide]');
  let masquer = false;
  // flamants : un emplacement peut compter plusieurs objets (data-nb), total du jeu (data-col-total) et paliers (50, 100, 125)
  const totEl = box.querySelector('[data-col-total]'), paliers = [...box.querySelectorAll('[data-palier]')];
  const poids = (li) => Number(li.dataset.nb) || 1;
  const total = totEl ? Number(totEl.dataset.colTotal) : items.reduce((s, li) => s + poids(li), 0);
  // cartes : filtres (collection, couleur, région, statut), compteurs par collection ; « data-hors » = repère hors des 480
  const filtres = [...box.querySelectorAll('[data-f]')], sets = [...box.querySelectorAll('[data-set]')];
  const nSets = box.querySelector('[data-col-sets]'), parSets = !!box.querySelector('[data-paliers-sets]'), tout = box.querySelector('[data-col-tout]');

  function afficher() {
    const t = lire(), mots = q && q.value ? norm(q.value).split(' ').filter(Boolean) : [];
    const f = Object.fromEntries(filtres.map((s) => [s.dataset.f, s.value]));
    let n = 0, visibles = 0;
    items.forEach((li) => {
      const alts = li.dataset.alt ? li.dataset.alt.split(' ') : [];
      const ok = t.has(li.dataset.id) || alts.some((x) => t.has(x)); if (ok && !li.hasAttribute('data-hors')) n += poids(li);
      li.classList.toggle('is-found', ok);
      li.querySelector('[data-trouve]').setAttribute('aria-pressed', String(ok));
      const d = li.dataset, hors = li.hasAttribute('data-hors');
      const filtre = (!f.c || (!hors && d.c === f.c)) && (!f.v || (!hors && d.v === f.v)) && (!f.r || (!hors && d.r === f.r)) && (!f.s || (f.s === 'oui') === ok) && (!f.fi || (!hors && d.fi === f.fi));
      const vu = (!masquer || !ok) && filtre && mots.every((m) => d.text.includes(m));
      li.hidden = !vu; if (vu && !hors) visibles++;
    });
    zones.forEach((z) => { z.hidden = !z.querySelector('.col-it:not([hidden])'); });
    let complets = 0;
    const actif = mots.length || filtres.some((s) => s.value);
    sets.forEach((z) => {
      const l = [...z.querySelectorAll('.col-it')], k = l.filter((li) => li.classList.contains('is-found')).length;
      z.querySelector('[data-set-n]').textContent = k; z.querySelector('[data-set-bar]').style.width = `${Math.round((k / l.length) * 100)}%`;
      z.classList.toggle('is-done', k === l.length); if (k === l.length) complets++;
      if (actif && !z.hidden) z.open = true;
    });
    if (nSets) nSets.textContent = complets;
    nEl.textContent = n; bar.style.width = `${Math.min(100, Math.round((n / total) * 100))}%`;
    paliers.forEach((p) => p.classList.toggle('is-ok', (parSets ? complets : n) >= Number(p.dataset.palier)));
    vide.hidden = visibles > 0;
  }
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-trouve]'); if (!b) return;
    const t = lire(), id = b.dataset.trouve, li = b.closest('.col-it'), alts = li && li.dataset.alt ? li.dataset.alt.split(' ') : [];
    // décocher une carte retire aussi ses autres emplacements cochés (sinon elle resterait comptée)
    if (t.has(id) || alts.some((x) => t.has(x))) { t.delete(id); alts.forEach((x) => t.delete(x)); } else { t.add(id); window.LG && window.LG.toast && window.LG.toast('Trouvé !'); }
    ecrire(t); afficher();
  });
  if (q) { let tm; q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(afficher, 80); }); }
  if (cacher) cacher.addEventListener('click', () => { masquer = !masquer; cacher.setAttribute('aria-pressed', String(masquer)); afficher(); });
  filtres.forEach((s) => s.addEventListener('change', afficher));
  if (tout) tout.addEventListener('click', () => { const o = sets.some((z) => !z.open); sets.forEach((z) => { z.open = o; }); });
  document.addEventListener('lg:remote', afficher);
  afficher();
  // lien direct vers une carte (#o-…) depuis la carte interactive : déplier sa collection et la montrer
  const viser = () => {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    const el = document.getElementById(id); if (!el || !box.contains(el)) return;
    const d = el.closest('details'); if (d) d.open = true;
    el.classList.add('is-vise'); el.scrollIntoView({ block: 'center' });
  };
  viser(); window.addEventListener('hashchange', viser);
})();
