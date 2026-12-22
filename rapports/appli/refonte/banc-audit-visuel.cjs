// Audit visuel automatique : textes parasites, chevauchements de texte, images rognées/déformées, débordements,
// éléments sous la barre du bas en fin de défilement. Plusieurs états par écran (filtres, sections dépliées), 4 formats.
// Usage : node audit.cjs <dossier captures> [formats ex. 440x956,375x667,360x800,820x1180] [DEMO=1]
const { chromium } = require('playwright'); const fs = require('fs'); const B = 'http://localhost:8765/';
const OUT = process.argv[2] || '.', VP = (process.argv[3] || '440x956,375x667,360x800,820x1180').split(',').map((x) => x.split('x').map(Number));
const demo = process.env.DEMO ? JSON.parse(fs.readFileSync(__dirname + '/demo.json', 'utf8')) : null;
const ouvrir = async (p) => p.evaluate(() => document.querySelectorAll('details').forEach((d) => { if (!d.closest('[hidden]')) d.open = true; }));
const clic = (sel) => async (p) => { const e = await p.$(sel); if (e) { await e.click().catch(() => {}); await p.waitForTimeout(500); } };
const saisir = (sel, t) => async (p) => { const e = await p.$(sel); if (e) { await e.fill(t); await p.waitForTimeout(700); } };
const E = [
  ['accueil', '#/'], ['guides', '#/guides'], ['vehicules', '#/vehicules'], ['vehicule', '#/v/grotti-cheetah-95'], ['garage', '#/garage'], ['comparer', '#/comparer'],
  ['armes', '#/armes'], ['arme', '#/a/pistolet'], ['arsenal', '#/arsenal'], ['arsenal-obt', '#/arsenal', clic('[data-arf="obt"]')],
  ['missions-hist', '#/missions', clic('[data-mv="histoire"]'), ouvrir], ['missions-fac', '#/missions', clic('[data-mv="fac"]'), ouvrir], ['missions-man', '#/missions', clic('[data-mv="man"]'), ouvrir], ['missions-toutes', '#/missions', clic('[data-mv="toutes"]'), ouvrir],
  ['missions-rech', '#/missions', saisir('[data-mq]', 'lucia')], ['mission', '#/m/island-dreams'], ['mission-fac', '#/missions', clic('[data-mv="fac"]'), ouvrir, clic('.mr a')],
  ['collections', '#/collections'], ['collection', '#/c/cartes-a-collectionner'], ['album', '#/c/cartes-a-collectionner', clic('[data-alb]')],
  ['codes', '#/codes', ouvrir], ['codes-xbox', '#/codes', clic('[data-kpf="xbox"]')], ['astuces', '#/astuces'], ['astuce', '#/t/argent-debut'],
  ['secrets', '#/secrets', ouvrir], ['secrets-trouves', '#/secrets', clic('[data-sf="t"]'), ouvrir], ['favoris', '#/favoris'], ['profil', '#/profil'], ['monprofil', '#/monprofil'], ['badges', '#/badges'],
  ['parametres', '#/parametres'], ['perso', '#/personnaliser'], ['horsligne', '#/horsligne'],
  ['recherche-arme', '#/recherche', saisir('input[type=search]', 'couteau')], ['recherche-veh', '#/recherche', saisir('input[type=search]', 'cheetah')], ['recherche-mission', '#/recherche', saisir('input[type=search]', 'scooter')],
  ['encyclopedie', 'encyclopedie/index.html'], ['glitchs', 'glitchs/index.html'], ['actualites', 'actualites/index.html'], ['compte', 'compte/index.html'], ['carte', 'carte/index.html'],
];
(async () => { const br = await chromium.launch(); const bilan = {}; let total = 0;
  for (const [w, h] of VP) for (const sp of [0, 1]) {
    if (sp && w !== VP[0][0]) continue; // anti-spoiler : seulement au premier format
    const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 700 });
    await c.addInitScript(([d, sp]) => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); if (d) for (const [k, v] of Object.entries(d)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); const P = JSON.parse(localStorage.getItem('lg:prefs') || '{}'); P.spoil = sp ? 'off' : ''; localStorage.setItem('lg:prefs', JSON.stringify(P)); }, [demo, sp]);
    const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    for (const [nom, r, ...act] of E) { if (process.env.ONLY && !process.env.ONLY.split(',').includes(nom)) continue;
      await p.goto(B + (r.startsWith('#') ? 'index.html' + r : r)); await p.waitForTimeout(1100);
      await p.addStyleTag({ content: '*{content-visibility:visible!important}' });
      if (process.env.SAFE) await p.addStyleTag({ content: ':root,html,html.est-appli{--st:59px!important;--sat:59px!important;--sbm:34px!important}' }); // encoche simulée (iPhone 16 Pro Max : 59 px en haut, 34 px en bas) // sinon les blocs hors écran renvoient des positions fictives
      for (const a of act) await a(p);
      // défilement progressif : charge les images différées comme le ferait un utilisateur, puis retour en haut
      { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60); } await p.waitForTimeout(500); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); }
      const res = await p.evaluate(async () => {
        const pb = [], vis = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && e.getClientRects().length; };
        const fixe = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x).position; if (s === 'fixed' || s === 'sticky') return true; } return false; };
        // partie réellement visible d'un rectangle : rognée par les ancêtres qui masquent leur débordement (details fermés, lignes limitées, zones masquées)
        const coupe = (e, q) => { let r = { left: q.left, top: q.top, right: q.right, bottom: q.bottom };
          for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x);
            if (x.tagName === 'DETAILS' && !x.open && !e.closest('summary')) return null;
            if (s.clipPath !== 'none' || (s.clip && s.clip !== 'auto') || s.visibility === 'hidden') return null;
            if (s.overflow !== 'visible' || s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.webkitLineClamp !== 'none') { const b = x.getBoundingClientRect(); r = { left: Math.max(r.left, b.left), top: Math.max(r.top, b.top), right: Math.min(r.right, b.right), bottom: Math.min(r.bottom, b.bottom) }; if (r.right - r.left < 2 || r.bottom - r.top < 2) return null; } }
          return { ...r, width: r.right - r.left, height: r.bottom - r.top }; };
        // 1. textes parasites
        const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const T = [];
        while ((n = tw.nextNode())) { const t = n.nodeValue.trim(); if (!t || !n.parentElement || !vis(n.parentElement) || n.parentElement.closest('script,style,noscript,[hidden],[aria-hidden="true"] svg')) continue;
          if (/\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]/.test(t)) pb.push('texte parasite : « ' + t.slice(0, 60) + ' »');
          const rg = document.createRange(); rg.selectNodeContents(n); const rs = [...rg.getClientRects()].filter((q) => q.width > 2 && q.height > 4).map((q) => coupe(n.parentElement, q)).filter((q) => q && q.width > 2 && q.height > 4); if (rs.length) T.push({ n, e: n.parentElement, rs, f: fixe(n.parentElement), t }); }
        // 2. chevauchements de texte (hors éléments fixes, hors flou)
        const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const A = T[i], Bq = T[j]; if (A.f !== Bq.f || A.f) continue; if (A.e.closest('.flou,.xw') || Bq.e.closest('.flou,.xw')) continue;
          for (const a of A.rs) for (const b of Bq.rs) { const s = inter(a, b); if (s > 0.25 * Math.min(a.width * a.height, b.width * b.height)) { pb.push('textes superposés : « ' + A.t.slice(0, 30) + ' » / « ' + Bq.t.slice(0, 30) + ' »'); break; } } }
        // 3. images de catalogue rognées ou déformées (photos authentiques ; les illustrations décoratives .ill sont exclues)
        document.querySelectorAll('img').forEach((im) => { if (!vis(im) || !im.naturalWidth || im.classList.contains('ill') || im.closest('.xhero,.xmap,.prf2,.bans,.ban-im,.ill-v,.gl-vis--ill,.appli-th,.door')) return; const q = im.getBoundingClientRect(); if (q.width < 30 || q.height < 20) return;
          const fit = getComputedStyle(im).objectFit, rn = im.naturalWidth / im.naturalHeight, rb = q.width / q.height, k = Math.min(rn, rb) / Math.max(rn, rb);
          if (fit === 'fill' && k < 0.95) pb.push('image déformée : ' + im.src.split('/').pop() + ' (' + Math.round((1 - k) * 100) + ' %)');
          if (fit === 'cover' && k < 0.85) pb.push('image rognée de ' + Math.round((1 - k) * 100) + ' % : ' + im.src.split('/').pop() + ' [' + (im.parentElement.className || '').toString().slice(0, 20) + ']'); });
        // 3a. images non chargées après défilement complet (fichier absent ou chemin faux)
        document.querySelectorAll('img').forEach((i) => { if (vis(i) && i.getAttribute('src') && i.complete && !i.naturalWidth) pb.push('image non chargée : ' + i.getAttribute('src').split('/').pop()); });
        // 3b. icônes invisibles : trait de la même couleur que le fond de leur pastille
        const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number), proche = (a, b) => a.length === 3 && b.length === 3 && a.every((v, i) => Math.abs(v - b[i]) < 40);
        const fond = (e) => { for (let x = e; x; x = x.parentElement) for (const ps of [null, '::before', '::after']) { const st = getComputedStyle(x, ps); if (ps && (st.content === 'none' || st.content === 'normal' || parseFloat(st.width) < 0.6 * x.getBoundingClientRect().width)) continue; const m = (st.backgroundColor.match(/[\d.]+/g) || []).map(Number); if (m.length >= 3 && (m.length === 3 || m[3] >= 0.5)) return m.slice(0, 3); } return [7, 9, 13]; };
        document.querySelectorAll('svg.ic').forEach((g) => { if (!vis(g) || g.closest('.flou,[aria-pressed="false"],[aria-checked="false"],.t30 summary,.card-cta')) return; const s = getComputedStyle(g), col = rgb(s.stroke !== 'none' ? s.stroke : s.color);
          if (proche(col, fond(g))) pb.push('icône invisible (même couleur que son fond) dans [' + (g.parentElement.className || g.parentElement.tagName).toString().slice(0, 25) + ']'); });
        // 3c. encoche simulée : aucun texte ni bouton dans les 59 px du haut au repos
        if (getComputedStyle(document.documentElement).getPropertyValue('--sat').trim() === '59px') { [...document.querySelectorAll('a,button,input,h1,h2,b,span,small,p')].filter((e) => vis(e) && e.children.length < 3 && e.textContent.trim()).forEach((e) => { const q = e.getBoundingClientRect(); if (q.width > 2 && q.height > 2 && q.top < 55 && q.bottom > 4 && q.height < 120) pb.push('sous l’encoche : « ' + e.textContent.trim().slice(0, 25) + ' »'); }); }
        // 4. débordement horizontal
        if (document.documentElement.scrollWidth > innerWidth + 1) pb.push('débordement horizontal de ' + (document.documentElement.scrollWidth - innerWidth) + ' px');
        // 5. fin de page : dernier élément interactif atteignable au-dessus de la barre du bas
        scrollTo(0, 1e7); document.querySelectorAll('.liste,.vue,main').forEach((e) => { e.scrollTop = 1e7; }); await new Promise((r) => setTimeout(r, 350));
        const nav = document.querySelector('.tabbar,.appli-nav,nav.bas,[data-tabbar],.tb'), haut = nav ? nav.getBoundingClientRect().top : innerHeight;
        const I = [...document.querySelectorAll('a[href],button,input,select,[role=switch]')].filter((e) => vis(e) && !fixe(e) && !e.closest('[hidden],.tabbar,.appli-nav,details:not([open])'));
        const der = I.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
        if (der) { const q = der.getBoundingClientRect(); if (q.bottom > haut + 2) pb.push('dernier élément sous la barre du bas : « ' + (der.textContent || der.getAttribute('aria-label') || '').trim().slice(0, 30) + ' »'); }
        scrollTo(0, 0); return [...new Set(pb)]; });
      if (errs.length) res.push('erreur JS : ' + errs.splice(0).join(' | ').slice(0, 120));
      const cle = `${w}x${h}${sp ? ' sans spoiler' : ''}`; if (res.length) { (bilan[nom] = bilan[nom] || {})[cle] = res; total += res.length; }
      if (w === VP[0][0] && !sp) { await p.screenshot({ path: `${OUT}/${nom}.png`, fullPage: true }).catch(() => {}); }
    }
    await c.close(); }
  fs.writeFileSync(OUT + '/audit.json', JSON.stringify(bilan, null, 1));
  for (const [k, v] of Object.entries(bilan)) for (const [f, L] of Object.entries(v)) console.log(`${k} @${f} : ${L.slice(0, 4).join(' ; ')}${L.length > 4 ? ' … +' + (L.length - 4) : ''}`);
  console.log(total ? total + ' anomalie(s)' : 'audit visuel : aucune anomalie'); await br.close(); })();
