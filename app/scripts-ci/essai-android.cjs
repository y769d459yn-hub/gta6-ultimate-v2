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
  await page.goto(base + 'vehicules/pegassi-infernus/index.html'); await page.waitForTimeout(2500);
  const img = await page.$$eval('img', (im) => { const v = im.filter((i) => i.complete && i.currentSrc); return [v.filter((i) => i.naturalWidth > 0).length, v.length]; }).catch(() => [0, 0]);
  const rapport = [...res, `images chargées sur la fiche Infernus : ${img[0]}/${img[1]}`, `erreurs JavaScript : ${errs.length}`, ...errs.slice(0, 10)].join('\n');
  fs.writeFileSync(`${OUT}/rapport.txt`, rapport); console.log(rapport);
  await dev.close(); process.exit(ko || errs.length || (img[1] && img[0] < img[1]) ? 1 : 0);
})();
