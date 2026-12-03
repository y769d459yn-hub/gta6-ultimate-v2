// Pilote la WebView de l'appli (Playwright Android) : chaque page doit s'ouvrir sans erreur JavaScript.
const { _android } = require('playwright');
const fs = require('fs'); const OUT = process.argv[2];
const PAGES = ['index.html', 'carte/index.html', 'missions/index.html', 'vehicules/pegassi-infernus/index.html', 'dossiers/trophees/index.html', 'astuces/index.html', 'collection/meditation/index.html', 'compte/index.html'];
(async () => {
  const [dev] = await _android.devices();
  if (!dev) { console.log('::warning::émulateur introuvable par Playwright'); process.exit(0); }
  let page;
  try { const wv = await dev.webView({ pkg: 'fr.gta6facile.app' }, { timeout: 60000 }); page = await wv.page(); }
  catch (e) { console.log('::warning::WebView non pilotable :', e.message); await dev.close(); process.exit(0); }
  const errs = []; page.on('pageerror', (e) => errs.push(page.url() + ' :: ' + e.message));
  const base = new URL(page.url()).origin + '/'; const res = []; let ko = 0;
  for (const [i, p] of PAGES.entries()) {
    try {
      await page.goto(base + p, { timeout: 30000 }); await page.waitForTimeout(p.startsWith('carte') ? 4000 : 1500);
      const t = await page.title(); const ok = !!t && !/^Guides GTA 6 : astuces/.test(t) || p === 'index.html';
      if (!ok) ko++;
      res.push(`${ok ? '✓' : '✗'} ${p} — ${t}`);
      fs.writeFileSync(`${OUT}/${String(i + 2).padStart(2, '0')}-${p.split('/')[0] || 'accueil'}.png`, await dev.screenshot());
    } catch (e) { ko++; res.push(`✗ ${p} — ${e.message}`); }
  }
  // Android 15+ (affichage bord à bord) : l'en-tête ne doit pas passer sous la barre d'état, ni la barre du bas sous les boutons système
  await page.goto(base + 'index.html'); await page.waitForTimeout(1500);
  const bords = await page.evaluate(() => {
    const t = document.createElement('div'); t.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(t);
    const cs = getComputedStyle(t); const h = document.querySelector('header'); const b = document.querySelector('nav.tabbar');
    return { haut: parseFloat(cs.height), bas: parseFloat(cs.paddingBottom), entete: h ? Math.round(h.getBoundingClientRect().top) : null, barre: b ? Math.round(innerHeight - b.getBoundingClientRect().bottom) : null, vh: innerHeight };
  }).catch((e) => ({ erreur: e.message }));
  res.push(`bords de l'écran : ${JSON.stringify(bords)}`);
  await page.goto(base + 'vehicules/pegassi-infernus/index.html'); await page.waitForTimeout(2500);
  const img = await page.$$eval('img', (im) => { const v = im.filter((i) => i.complete && i.currentSrc); return [v.filter((i) => i.naturalWidth > 0).length, v.length]; }).catch(() => [0, 0]);
  // mise à jour à distance (données) sur le vrai téléphone virtuel : fichier écrit par Filesystem, servi à la place de celui de l'appli
  let maj = 'mise à jour : non essayée';
  try {
    await page.evaluate(async () => {
      const P = window.Capacitor.Plugins;
      await P.Filesystem.writeFile({ path: 'contenu/v5/data/communaute.json', directory: 'DATA', data: '{"__essai_ci":1}', encoding: 'utf8', recursive: true });
      await P.Preferences.set({ key: 'contenu.etat', value: JSON.stringify({ actif: { format: 2, version: 99999999999999, fichiers: { 'data/communaute.json': { sha256: 'x', v: 5 } } }, precedent: null, essai: null, verif: Date.now() }) });
    });
    await page.reload(); await page.waitForTimeout(1500);
    const lu = await page.evaluate(() => fetch('/data/communaute.json').then((r) => r.text()));
    const reseau = await page.evaluate(async () => { try { const r = await fetch('https://gta6facile.fr/appli/contenu/manifeste.json', { cache: 'no-store' }); const m = await r.json(); return 'manifeste en ligne lu (version ' + m.version + ', ' + Object.keys(m.fichiers).length + ' fichiers)'; } catch (e) { return 'manifeste injoignable : ' + e.message; } });
    const bon = lu.includes('__essai_ci');
    if (!bon) ko++;
    maj = `${bon ? '✓' : '✗'} mise à jour des données : fichier téléchargé servi à la place de celui de l'appli ; ${reseau}`;
    await page.evaluate(async () => { const P = window.Capacitor.Plugins; await P.Preferences.remove({ key: 'contenu.etat' }); await P.Filesystem.rmdir({ path: 'contenu', directory: 'DATA', recursive: true }).catch(() => {}); });
  } catch (e) { ko++; maj = '✗ mise à jour : ' + e.message; }
  res.push(maj);
  const rapport = [...res, `images chargées sur la fiche Infernus : ${img[0]}/${img[1]}`, `erreurs JavaScript : ${errs.length}`, ...errs.slice(0, 10)].join('\n');
  fs.writeFileSync(`${OUT}/rapport.txt`, rapport); console.log(rapport);
  await dev.close(); process.exit(ko || errs.length || (img[1] && img[0] < img[1]) ? 1 : 0);
})();
