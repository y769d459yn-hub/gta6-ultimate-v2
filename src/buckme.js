/* GTA 6 Facile — simulateur BuckMe (astuce « protéger son argent ») : plafond du compte selon le chapitre,
   argent exposé à la mort ou à la fin du chapitre 1, prochain palier d'épargne. Règles lues dans data/buckme.json. */
(() => {
  'use strict';
  const box = document.querySelector('[data-bk]'); if (!box) return;
  const $ = (s) => box.querySelector(s);
  const statuts = JSON.parse(box.dataset.statuts), paliers = box.dataset.paliers.split(',').map(Number), LIQ = Number(box.dataset.liquide);
  const f = (n) => Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' $';
  const champs = { ch: $('[data-bk-ch]'), liq: $('[data-bk-liq]'), cpt: $('[data-bk-cpt]'), ep: $('[data-bk-ep]'), cache: $('[data-bk-cache]') };
  const res = $('[data-bk-res]');
  const KEY = 'lg:buckme-sim';
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.keys(champs).forEach((k) => { if (v[k] != null) champs[k].value = v[k]; }); } catch (e) { /* */ }

  function calc() {
    const ch = Number(champs.ch.value), liq = Number(champs.liq.value) || 0, cpt = Number(champs.cpt.value) || 0, ep = Number(champs.ep.value) || 0, cache = Number(champs.cache.value) || 0;
    try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(champs).map(([k, el]) => [k, el.value])))); } catch (e) { /* */ }
    const st = statuts.filter((s) => s.c <= ch).pop() || statuts[0];
    const place = Math.max(0, st.p - cpt), L = [];
    L.push(['info', `Statut attendu au chapitre ${ch} : ${st.n}, compte courant plafonné à ${f(st.p)}${st.c === 4 ? ' (moment exact à confirmer)' : ''}.`]);
    if (liq > LIQ) L.push(['alerte', `Impossible : tu ne peux pas avoir plus de ${f(LIQ)} en liquide sur toi.`]);
    if (cpt > st.p) L.push(['alerte', `Ton compte dépasse le plafond de ${f(st.p)} : vérifie ton chapitre.`]);
    if (liq > 0) {
      if (place >= liq) L.push(['ok', `Dépose tes ${f(liq)} à un distributeur : il reste ${f(place)} de place sur ton compte. En cas de mort ou d’arrestation, ce liquide serait perdu.`]);
      else L.push(['alerte', `Ton compte n’a que ${f(place)} de place. Le reste (${f(liq - place)}) reste sur toi, à la merci d’une mort ou d’une arrestation, sauf si tu le places sur l’épargne familiale, d’où il ne ressortira jamais.`]);
    }
    if (ch === 1) {
      const perdu = liq + cpt + cache, garde = Math.min(ep, 5000);
      L.push(['alerte', `À la fin du chapitre 1, tu perdras ${f(perdu)} (liquide, compte courant et cachette). L’épargne familiale est conservée jusqu’à 5 000 $ : ici ${f(garde)}.`]);
      if (ep < 5000) L.push(['ok', `Pour sauver jusqu’à 5 000 $, place encore ${f(5000 - ep)} sur l’épargne avant la fin du chapitre. Le palier de 5 000 $ rapporte aussi 2 000 $ d’intérêts.`]);
    }
    const next = paliers.find((p) => p > ep);
    if (next) L.push(['info', `Prochain palier d’épargne : ${f(next)}, il te manque ${f(next - ep)}.`]);
    if (ch >= 2 && ep < 100000) L.push(['info', 'Selon NiaMeowDB, 100 000 $ d’épargne donnent 20 % de réduction sur les garages ; games.gg la lie au statut Gold (chapitre 3). À confirmer.']);
    res.innerHTML = '';
    L.forEach(([k, t]) => { const li = document.createElement('li'); li.className = 'bk-' + k; li.textContent = t; res.appendChild(li); });
  }
  Object.values(champs).forEach((el) => el.addEventListener('input', calc));
  calc();
})();
