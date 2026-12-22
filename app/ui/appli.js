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
  var ecrireL = function (k, v) { try { localStorage.setItem('gf:' + k, JSON.stringify(v)); } catch (e) {} };
  var h = location.pathname.replace(/\/$/, '/index.html'), seg = h.split('/')[1] || '';
  var rub = { actualites: 'Actualité', encyclopedie: 'Encyclopédie', dossiers: 'Dossier', astuces: 'Astuce', guides: 'Guide', lieux: 'Lieu', glitchs: 'Glitch', missions: 'Mission' }[seg] || 'Page du guide';
  var o = { h: h, t: h1.textContent.trim().slice(0, 90), s: rub, i: seg === 'actualites' ? 'book' : 'book' };
  var vus = lireL('vus').filter(function (x) { return x.h !== h; }); vus.unshift(Object.assign({ ts: Date.now() }, o)); ecrireL('vus', vus.slice(0, 40));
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
