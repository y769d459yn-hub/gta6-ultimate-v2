/* GTA 6 Facile — pages du guide dans l'appli : bouton Retour de l'en-tête (l'appli n'a pas de barre de navigateur).
   Retour à la page précédente ; sans historique (page ouverte directement), retour aux Guides de l'appli. */
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('[data-retour]');
  if (!b) return;
  e.preventDefault();
  if (history.length > 1 && document.referrer !== '') history.back();
  else location.href = b.getAttribute('data-retour');
});
/* Pages du guide dans l'appli : historique (gf:vus), « Lire plus tard » (gf:plustard) et bouton anti-spoiler. Sur cet appareil seulement. */
document.addEventListener('DOMContentLoaded', function () {
  if (!document.querySelector('.appli-retour') || document.documentElement.dataset.appli === 'carte') return;
  var h1 = document.querySelector('h1'); if (!h1) return;
  var lireL = function (k) { try { return JSON.parse(localStorage.getItem('gf:' + k) || '[]'); } catch (e) { return []; } };
  var ecrireL = function (k, v) { try { localStorage.setItem('gf:' + k, JSON.stringify(v)); } catch (e) {} if (k === 'plustard') { try { var m = JSON.parse(localStorage.getItem('gf:ea-maj') || '{}'); m[k] = Date.now(); localStorage.setItem('gf:ea-maj', JSON.stringify(m)); } catch (e) {} } };
  var h = location.pathname.replace(/\/$/, '/index.html'), seg = h.split('/')[1] || '';
  // en-tête façon appli : « ‹ Titre de la rubrique » (le logo, le menu et le fil d'Ariane du site sont masqués par appli.css)
  (function () { var T = {"actualites": "Actualités", "encyclopedie": "Encyclopédie", "glitchs": "Glitchs", "compte": "Mon compte", "vehicules": "Véhicules", "armes": "Armes", "missions": "Missions", "lieux": "Lieux", "astuces": "Astuces", "secrets": "Secrets", "collections": "Collections", "codes": "Codes de triche", "guides": "Guides", "dossiers": "Dossiers", "personnages": "Personnages", "carte": "Carte"}, hd = document.querySelector('header.top'), r = hd && hd.querySelector('.appli-retour'); if (!r || hd.querySelector('.appli-titre')) return; var t = document.createElement('span'); t.className = 'appli-titre'; t.textContent = T[seg] || (h1.textContent || '').trim().slice(0, 40); r.after(t); })();
  var rub = { actualites: 'Actualité', encyclopedie: 'Encyclopédie', dossiers: 'Dossier', astuces: 'Astuce', guides: 'Guide', lieux: 'Lieu', glitchs: 'Glitch', missions: 'Mission' }[seg] || 'Page du guide';
  var o = { h: h, t: h1.textContent.trim().slice(0, 90), s: rub, i: seg === 'actualites' ? 'book' : 'book' };
  if (!/^(compte|mentions-legales|a-propos|confidentialite|404\.html)$/.test(seg)) { var vus = lireL('vus').filter(function (x) { return x.h !== h; }); vus.unshift(Object.assign({ ts: Date.now() }, o)); ecrireL('vus', vus.slice(0, 40)); }
  var barre = document.createElement('div'); barre.className = 'appli-outils';
  var svgM = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
  var svgE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var article = /^(actualites|dossiers|encyclopedie|astuces|guides)$/.test(seg) && h.split('/').length > 3;
  if (article) {
    var bm = document.createElement('button'); bm.type = 'button';
    var majM = function () { var on = lireL('plustard').some(function (x) { return x.h === h; }); bm.setAttribute('aria-pressed', String(on)); bm.innerHTML = svgM + '<span>' + (on ? 'Dans « Plus tard »' : 'Lire plus tard') + '</span>'; };
    bm.addEventListener('click', function () { var L = lireL('plustard'), i = L.findIndex(function (x) { return x.h === h; }); if (i >= 0) L.splice(i, 1); else L.unshift(Object.assign({ ts: Date.now() }, o)); ecrireL('plustard', L); majM(); });
    majM(); barre.append(bm);
  }
  var zone = document.querySelector('[data-spoil-zone]');
  if (zone) zone.querySelectorAll('section:not(.related) p, section:not(.related) li, .lead').forEach(function (e) { e.classList.add('spoil'); });
  if (document.querySelector('.spoil') && !document.querySelector('[data-spoil-tg]')) {
    var bs = document.createElement('button'); bs.type = 'button';
    var prefs = function () { try { return JSON.parse(localStorage.getItem('lg:prefs') || '{}'); } catch (e) { return {}; } };
    var majS = function () { var off = prefs().spoil === 'off'; if (off) document.documentElement.dataset.spoil = 'off'; else delete document.documentElement.dataset.spoil; if (!off) document.querySelectorAll('.spoil.is-vu').forEach(function (e) { e.classList.remove('is-vu'); }); bs.setAttribute('aria-pressed', String(off)); bs.innerHTML = svgE + '<span>' + (off ? 'Sans spoiler' : 'Spoilers visibles') + '</span>'; };
    bs.addEventListener('click', function () { var P = prefs(); P.spoil = P.spoil === 'off' ? '' : 'off'; try { localStorage.setItem('lg:prefs', JSON.stringify(P)); } catch (e) {} majS(); });
    majS(); barre.append(bs);
  }
  if (barre.children.length) h1.after(barre);
});
/* Actualités : puces « Tout / Officiel Rockstar / À confirmer » (maquette 30), branchées sur le filtre « Statut » du site et ses compteurs */
document.addEventListener('DOMContentLoaded', function () {
  if (!/^\/actualites\/(index\.html)?$/.test(location.pathname)) return;
  var portes = document.querySelector('[data-filter="cat"]'), h1 = document.querySelector('h1'); if (!portes || !h1) return;
  var porte = function (v) { return portes.querySelector('[data-value="' + v + '"]'); };
  var n = function (v) { return document.querySelectorAll('.card--news[data-cat="' + v + '"]').length; };
  var R = document.createElement('div'); R.className = 'appli-puces'; R.setAttribute('role', 'group'); R.setAttribute('aria-label', 'Source');
  var P = [['', 'Tout', document.querySelectorAll('.card--news').length], ['officiel', 'Officiel Rockstar', n('officiel')], ['a-verifier', 'À confirmer', n('a-verifier')]];
  R.innerHTML = P.filter(function (p) { return p[2]; }).map(function (p) { return '<button type="button" data-ap="' + p[0] + '">' + p[1] + '</button>'; }).join(''); // filtres simplifiés, sans compteurs redondants
  document.body.classList.add('appli-actu');
  /* maquette 30 : une actualité illustrée à la une, puis des articles avec miniature (image de l'article, sinon illustration décorative) */
  fetch('../assets/illu.json').then(function (r) { return r.json(); }).then(function (L) {
    var S = new Set(L), deco = function (k, une) { return (une ? ['actu-' + k, 'actualites-une'] : ['actu-' + k]).concat(['actualites-une', 'encyclopedie-le-jeu', 'explorer-actualites']).filter(function (x) { return S.has(x); }); };
    document.querySelectorAll('.card--news').forEach(function (c, i) {
      var a = c.querySelector('.card-title a'); if (!a || c.querySelector('.appli-th')) return;
      // ordre : image propre de l'article, puis sa miniature dédiée, puis l'illustration de une
      var k = ((a.getAttribute('href') || '').match(/actualites\/([^/]+)\//) || [])[1] || '', d = deco(k, !i), j = 0;
      var t = document.createElement('a'); t.className = 'appli-th'; t.href = a.getAttribute('href'); t.tabIndex = -1; t.setAttribute('aria-hidden', 'true');
      var im = new Image(); im.alt = ''; im.decoding = 'async'; im.loading = i ? 'lazy' : 'eager';
      im.addEventListener('error', function () { if (j < d.length) im.src = '../assets/illu/' + d[j++] + '.webp'; else t.remove(); });
      im.src = '../assets/actu-' + k + '-800.webp';
      t.appendChild(im); c.insertBefore(t, c.firstChild);
    });
    var u = document.querySelector('.card--news'); if (u) u.classList.add('appli-une');
  }).catch(function () {});
  var maj = function () { var a = portes.querySelector('[aria-pressed="true"]'), v = a ? a.getAttribute('data-value') : ''; R.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ap') === v)); }); };
  R.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ap]'); if (!b) return; var v = b.getAttribute('data-ap'), a = portes.querySelector('[aria-pressed="true"]');
    if (v === '') { if (a) a.click(); } else if (!a || a.getAttribute('data-value') !== v) { var p = porte(v); if (p) p.click(); }
    setTimeout(maj, 0);
  });
  new MutationObserver(maj).observe(portes, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
  h1.after(R); maj();
});
/* Encyclopédie (accueil) : « Consultés récemment » (historique de l'appareil) et mode sans spoiler (maquette 31) */
document.addEventListener('DOMContentLoaded', function () {
  if (!/^\/encyclopedie\/(index\.html)?$/.test(location.pathname)) return;
  var h1 = document.querySelector('h1'); if (!h1) return;
  var lireJ = function (k, d) { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  fetch('../assets/illu.json').then(function (r) { return r.json(); }).then(function (L) { document.querySelectorAll('.doors--6 .door[data-value]').forEach(function (d) { var n = 'encyclopedie-' + d.dataset.value; if (L.indexOf(n) >= 0) d.style.setProperty('background-image', 'linear-gradient(180deg,transparent 35%,rgba(0,0,0,.85)),url(../assets/illu/' + n + '.webp)', 'important'); }); }).catch(function () {});
  var B = document.createElement('div'); B.className = 'appli-ency';
  var vus = lireJ('gf:vus', '[]').filter(function (x) { return /^\/encyclopedie\/[^/]+\//.test(x.h); }).slice(0, 4);
  var prefs = function () { return lireJ('lg:prefs', '{}'); };
  var sw = function () { var off = prefs().spoil === 'off'; return '<button type="button" class="appli-sp" role="switch" aria-checked="' + off + '"><span>Mode anti-spoiler</span><i aria-hidden="true"></i></button>'; };
  B.innerHTML = sw() + (vus.length ? '<h2 class="appli-h">Consultés récemment</h2><div class="appli-vus">' + vus.map(function (x) { return '<a href="' + esc('.' + x.h.replace(/^\/encyclopedie/, '')) + '"><b>' + esc(x.t) + '</b><small>' + esc(x.s || 'Encyclopédie') + '</small></a>'; }).join('') + '</div>' : '');
  B.addEventListener('click', function (e) {
    var b = e.target.closest('.appli-sp'); if (!b) return; var P = prefs(); P.spoil = P.spoil === 'off' ? '' : 'off';
    try { localStorage.setItem('lg:prefs', JSON.stringify(P)); } catch (er) {}
    if (P.spoil) document.documentElement.dataset.spoil = 'off'; else delete document.documentElement.dataset.spoil;
    b.setAttribute('aria-checked', String(P.spoil === 'off'));
  });
  h1.after(B);
});
/* Glitchs : emplacement d'illustration immersive à la place du grand pictogramme (visuel propre au glitch, sinon à sa catégorie, sinon décor proche) */
document.addEventListener('DOMContentLoaded', function () {
  if (!/^\/glitchs\//.test(location.pathname)) return;
  var V = document.querySelectorAll('.gl-vis'); if (!V.length) return;
  fetch('../'.repeat(Math.max(0, location.pathname.split('/').length - 2)) + 'assets/illu.json').then(function (r) { return r.json(); }).then(function (L) {
    var S = new Set(L), base = '../'.repeat(Math.max(0, location.pathname.split('/').length - 2)) + 'assets/illu/';
    var secours = { argent: 'astuce-argent', vehicules: 'astuce-vehicules', armes: 'reprendre-armes', exploration: 'astuce-exploration' };
    V.forEach(function (a) {
      var c = a.closest('[data-gl-item]'), id = ((a.getAttribute('href') || '').match(/glitchs\/([^/]+)\//) || [])[1] || '', cat = c ? c.dataset.cat : '';
      var n = ['glitch-' + id, 'glitchs-' + cat, secours[cat] || 'astuce-gameplay'].find(function (x) { return S.has(x); }); if (!n) return;
      a.classList.add('gl-vis--ill'); a.innerHTML = '<img src="' + base + n + '.webp" alt="" loading="lazy" decoding="async">';
    });
  }).catch(function () {});
});
/* Compte : « Continuer sans compte » toujours proposé quand on n'est pas connecté (la progression reste sur l'appareil) */
document.addEventListener('DOMContentLoaded', function () {
  if (!/^\/compte\//.test(location.pathname)) return;
  var off = document.querySelector('[data-auth-off]'); if (!off || off.querySelector('.appli-sans')) return;
  // juste après les boutons Apple / Google, avant l'e-mail : visible sans défilement, jamais sous la barre du bas
  off.querySelectorAll('form[data-form="connexion"], form[data-form="inscription"]').forEach(function (f) {
    var d = document.createElement('div'); d.className = 'appli-sans';
    d.innerHTML = '<a class="appli-sans-b" href="../index.html#/profil">Continuer sans compte</a><p>Ta progression et tes favoris restent sur cet appareil.</p>';
    var l = f.querySelector(':scope > label'); if (l) f.insertBefore(d, l); else f.appendChild(d);
  });
});
