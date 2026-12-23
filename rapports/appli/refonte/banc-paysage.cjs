// Banc de non-régression paysage / iPad : marges sûres latérales et vues larges (liste + fiche).
// Encoche simulée en injectant --sal/--sar (Chromium n'émule pas env(safe-area-inset-*)) : 59 px à gauche (paysage gauche) puis à droite (paysage droit).
// Contrôles : erreurs JS ; aucun texte, bouton, lien ou champ visible (zone réellement visible, découpe des conteneurs comprise) dans la bande de l'encoche ;
// fiches réelles ET identifiants inconnus (anciens liens) en vue large. Le témoin (règles désactivées) doit échouer, sinon le banc est invalide.
// Usage : node banc-paysage.cjs [url] [temoin]
const { chromium } = require('playwright'); const B = process.argv[2] || 'http://localhost:8765/'; const TEMOIN = process.argv[3] === 'temoin';
const R = ['?bv=1#/', '#/', '#/guides', '#/vehicules', '#/v/grotti-cheetah-95', '#/v/inconnu-xyz', '#/armes', '#/a/38', '#/a/baseball-bat', '#/a/inconnue-xyz', '#/arsenal',
  '#/missions', '#/m/island-dreams', '#/m/inconnue-xyz', '#/collections', '#/c/cartes-a-collectionner', '#/codes', '#/astuces', '#/t/argent-debut', '#/t/inconnue-xyz',
  '#/secrets', '#/favoris', '#/profil', '#/badges', '#/parametres', '#/recherche', 'encyclopedie/index.html', 'glitchs/index.html', 'actualites/index.html', 'compte/index.html', 'carte/index.html'];
const F = [[956, 440, 'g'], [956, 440, 'd'], [844, 390, 'g'], [844, 390, 'd'], [667, 375, '0'], [1024, 1366, '0'], [1366, 1024, '0'], [820, 1180, '0']];
(async () => { const br = await chromium.launch(); const pb = []; let n = 0;
  for (const [w, h, cote] of F) {
    const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 700 });
    await c.addInitScript(() => { try { if (location.search.includes('bv=1')) localStorage.removeItem('gf:bienvenue'); else localStorage.setItem('gf:bienvenue', '1'); } catch (e) {} });
    const p = await c.newPage(); let errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 90)));
    const sal = cote === 'g' ? 59 : 0, sar = cote === 'd' ? 59 : 0;
    for (const r of R) { errs = [];
      await p.goto(B + (/^[#?]/.test(r) ? 'index.html' + r : r)); await p.waitForTimeout(r.includes('carte') ? 2500 : 900);
      await p.addStyleTag({ content: `:root,html,html.est-appli{--sal:${sal}px!important;--sar:${sar}px!important}` + (TEMOIN ? 'body,#app{padding-left:0!important;padding-right:0!important}.tab,.tabbar{left:0!important}' : '') });
      await p.waitForTimeout(300);
      const fautes = await p.evaluate(([sal, sar]) => { const W = innerWidth, H = innerHeight;
        const visRect = (e) => { let q = e.getBoundingClientRect(); let L = q.left, R = q.right, T = q.top, Bo = q.bottom;
          for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const z = a.getBoundingClientRect(); L = Math.max(L, z.left); R = Math.min(R, z.right); T = Math.max(T, z.top); Bo = Math.min(Bo, z.bottom); } }
          return { L, R, T, Bo }; };
        const out = [];
        document.querySelectorAll('a,button,input,select,h1,h2,h3,p,li,span,b,small,label').forEach((e) => { const s = getComputedStyle(e);
          if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0 || !e.getClientRects().length || /rect\(0/.test(s.clip) || e.matches('.skip:not(:focus),.sr-only')) return;
          if (!e.textContent.trim() && !/^(A|BUTTON|INPUT|SELECT)$/.test(e.tagName)) return; if (e.closest('[hidden],[aria-hidden="true"]')) return;
          const v = visRect(e); if (v.R - v.L < 3 || v.Bo - v.T < 3 || v.Bo <= 0 || v.T >= H) return;
          if (sal && v.L < sal - 1 && v.R > 0) out.push('gauche : ' + e.tagName + ' « ' + e.textContent.trim().slice(0, 30) + ' » x=' + Math.round(v.L));
          if (sar && v.R > W - sar + 1 && v.L < W) out.push('droite : ' + e.tagName + ' « ' + e.textContent.trim().slice(0, 30) + ' » x=' + Math.round(v.R));
          if (v.R > W + 1 && v.L < W && !sar && e.closest('#app,main') && !e.closest('[class*=strip],[class*=chips],[class*=cats],.scroll,.rail')) out.push('déborde à droite : ' + e.tagName + ' « ' + e.textContent.trim().slice(0, 30) + ' »'); });
        return [...new Set(out)].slice(0, 4); }, [sal, sar]);
      n++; if (errs.length || fautes.length) pb.push(`${r} @${w}x${h}${cote !== '0' ? ' encoche ' + (cote === 'g' ? 'gauche' : 'droite') : ''} : ${[...errs.map((e) => 'JS ' + e), ...fautes].join(' ; ')}`);
    }
    await c.close(); }
  console.log(pb.join('\n')); console.log(`${n} contrôles, ${pb.length} anomalie(s)${TEMOIN ? ' [TÉMOIN : doit être > 0]' : ''}`); await br.close(); process.exit(TEMOIN ? (pb.length ? 0 : 1) : (pb.length ? 1 : 0)); })();
