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
    const h = document.querySelector('header.top'); const b = document.querySelector('nav.tabbar');
    const sat = parseFloat(getComputedStyle(h).paddingTop) || 0;
    // la vue occupe-t-elle tout l'écran (bord à bord) ou Capacitor l'a-t-il décalée sous la barre d'état ?
    const decale = Math.round(screen.height - innerHeight);
    return { sat, decale, entete: Math.round(h.getBoundingClientRect().top), barre: b ? Math.round(innerHeight - b.getBoundingClientRect().bottom) : null, vh: innerHeight, ecran: screen.height };
  }).catch((e) => ({ erreur: e.message }));
  const bordsOk = !bords.erreur && (bords.sat >= 20 || bords.decale >= 20);
  if (!bordsOk) ko++;
  res.push(`${bordsOk ? '✓' : '✗'} barre d'état : en-tête dégagé (${JSON.stringify(bords)})`);
  await page.goto(base + 'vehicules/pegassi-infernus/index.html'); await page.waitForTimeout(2500);
  const img = await page.$$eval('img', (im) => { const v = im.filter((i) => i.complete && i.currentSrc); return [v.filter((i) => i.naturalWidth > 0).length, v.length]; }).catch(() => [0, 0]);
  // mises à jour à distance sur le vrai téléphone virtuel (module natif « Contenu »)
  let maj = [];
  const CT = (f, ...a) => page.evaluate(([f, a]) => window.Capacitor.Plugins.Contenu[f](...a), [f, a]);
  const attendre = async () => { await page.waitForTimeout(4000); await page.waitForLoadState('load').catch(() => {}); };
  try {
    // 1. chaîne complète contre le vrai site : l'appli se croit « ancienne » et récupère ce qui diffère en ligne
    await page.evaluate(() => localStorage.setItem('natif.essai', '1'));
    await page.goto(base + 'index.html'); await page.waitForTimeout(1500);
    const t0 = Date.now();
    const r1 = await page.evaluate(() => window.natifEssaiMaj ? window.natifEssaiMaj() : null);
    const a1 = r1 && r1.etat.actif;
    maj.push(`mise à jour réelle : ${a1 ? `version ${a1.version}, ${Object.keys(a1.fichiers).length} fichiers différents de l'appli, ${Math.round((Date.now() - t0) / 1000)} s` : 'aucune (' + JSON.stringify(r1 && r1.etat.dernierEchec || 'contenu identique') + ')'}`);
    if (a1) {
      if (r1.natif.retenu !== 'v' + a1.version) { ko++; maj.push('✗ version téléchargée non retenue : ' + JSON.stringify(r1.natif)); }
      await CT('activer', { version: 'v' + a1.version, maintenant: true }); await attendre();
      const e0 = errs.length;
      for (const p of ['index.html', 'carte/index.html', 'vehicules/pegassi-infernus/index.html', 'a-propos/index.html']) { await page.goto(base + p); await page.waitForTimeout(p.startsWith('carte') ? 4000 : 1200); }
      const e = await page.evaluate(() => window.Capacitor.Plugins.Contenu.etat());
      const ok = e.servi === 'v' + a1.version && errs.length === e0;
      if (!ok) ko++;
      maj.push(`${ok ? '✓' : '✗'} appli servie depuis la version téléchargée : 4 pages, ${errs.length - e0} erreur JavaScript`);
    }
    // 2. page modifiée + image téléchargée par le module natif, puis retour au contenu livré
    const V = 'v20990101000000';
    const t1 = Date.now();
    await CT('preparer', { version: V, depuis: 'paquet' });
    const copie = Math.round((Date.now() - t1) / 1000);
    await page.goto(base + 'a-propos/index.html'); await page.waitForTimeout(800);
    const texte = (await page.evaluate(() => fetch('/a-propos/index.html').then((r) => r.text()))).replace('</h1>', ' ESSAI-CI-PAGE</h1>');
    await CT('ecrire', { version: V, chemin: 'a-propos/index.html', texte });
    const m = await page.evaluate(() => fetch('https://gta6facile.fr/appli/contenu/manifeste.json', { cache: 'no-store' }).then((r) => r.json()));
    const [ir, inf] = Object.entries(m.fichiers).find(([r]) => /^catalogue\/.+\.webp$/.test(r));
    await CT('telecharger', { version: V, chemin: ir, sha256: inf.sha256, taille: inf.taille });
    let refus = 'non';
    try { await CT('telecharger', { version: V, chemin: ir, sha256: '0'.repeat(64), taille: inf.taille }); } catch (e) { refus = 'oui'; }
    try { await CT('ecrire', { version: V, chemin: '../../shared_prefs/x.json', texte: '{}' }); refus += '/non'; } catch (e) { refus += '/oui'; }
    try { await CT('ecrire', { version: V, chemin: 'assets/natif.js', texte: '' }); refus += '/non'; } catch (e) { refus += '/oui'; }
    await CT('activer', { version: V, maintenant: true }); await attendre();
    const e1 = errs.length;
    await page.goto(base + 'a-propos/index.html'); await page.waitForTimeout(1500);
    const place = ((await CT('etat')).octets || {})[V];
    const vu = await page.evaluate(() => ({ marque: document.body.innerText.includes('ESSAI-CI-PAGE'), appli: document.documentElement.classList.contains('est-appli') }));
    const imgOk = await page.evaluate((ir) => new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = '/' + ir; }), ir);
    await CT('activer', { version: 'paquet', maintenant: true }); await attendre();
    await page.goto(base + 'a-propos/index.html'); await page.waitForTimeout(1000);
    const retour = !(await page.evaluate(() => document.body.innerText.includes('ESSAI-CI-PAGE')));
    const bon = vu.marque && vu.appli && imgOk && retour && refus === 'oui/oui/oui' && errs.length === e1;
    if (!bon) ko++;
    maj.push(`${bon ? '✓' : '✗'} page mise à jour affichée (${vu.marque}), code de l'appli actif (${vu.appli}), image téléchargée (${imgOk}), refus empreinte/chemin/code (${refus}), retour au contenu livré (${retour}) ; version préparée en ${copie} s, place utilisée : ${place == null ? '?' : Math.round(place / 1024) + ' Ko'}`);
  } catch (e) { ko++; maj.push('✗ mise à jour : ' + e.message); }
  // publicités de démonstration (mode testeur) et Premium, sur le vrai téléphone virtuel
  const pub = [];
  try {
    const etat = () => page.evaluate(() => window.natifEssaiPub ? window.natifEssaiPub() : null);
    await page.evaluate(() => { localStorage.setItem('natif.essai', '1'); localStorage.setItem('natif.testeur', '1'); localStorage.removeItem('natif.premium'); sessionStorage.clear(); });
    const e0 = errs.length;
    await page.goto(base + 'missions/index.html'); await page.waitForTimeout(15000);
    let s = await etat();
    fs.writeFileSync(`${OUT}/20-pub-banniere.png`, await dev.screenshot());
    const charge = s && s.evts.some((x) => x.startsWith('bannerAdLoaded'));
    pub.push(`${charge ? '✓' : '⚠'} bannière de démonstration : consentement ${s && s.consent ? s.consent.status + ' / annonces ' + s.consent.canRequestAds : '?'}, hauteur réservée ${s && s.h}, événements ${JSON.stringify(s && s.evts)}`);
    await page.goto(base + 'vehicules/index.html'); await page.waitForTimeout(3000);
    await page.evaluate(() => { const x = document.querySelector('.natif-pub'); x && x.scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(12000);
    s = await etat();
    fs.writeFileSync(`${OUT}/21-pub-liste.png`, await dev.screenshot());
    const natifOk = s && s.evts.some((x) => x.startsWith('nativeAdLoaded'));
    pub.push(`${natifOk ? '✓' : '⚠'} véhicules : ${s && s.slots} emplacements, ${s && s.feeds} liste d'annonces, bannière ${s && s.banniere}, événements ${JSON.stringify(s && s.evts)}`);
    await page.goto(base + 'carte/index.html'); await page.waitForTimeout(5000);
    s = await etat();
    fs.writeFileSync(`${OUT}/22-pub-carte.png`, await dev.screenshot());
    const carteOk = s && !s.banniere && !s.slots && /^0px$|^$/.test(String(s.h).trim());
    if (!carteOk) ko++;
    pub.push(`${carteOk ? '✓' : '✗'} carte : aucune publicité (${JSON.stringify(s && { b: s.banniere, slots: s.slots, h: s.h })})`);
    const achats = await page.evaluate(() => window.Capacitor.Plugins.Achats.droits().then((r) => 'droits lus : ' + JSON.stringify(r), (e) => 'store indisponible (normal sans compte Google) : ' + (e.code || '') + ' ' + e.message));
    pub.push(`✓ module Achats présent, ${achats}`);
    await page.evaluate(() => window.natifEssaiPremium(true));
    await page.goto(base + 'missions/index.html'); await page.waitForTimeout(6000);
    s = await etat();
    fs.writeFileSync(`${OUT}/23-premium-sans-pub.png`, await dev.screenshot());
    const premOk = s && s.premium && !s.banniere && !s.slots;
    if (!premOk) ko++;
    pub.push(`${premOk ? '✓' : '✗'} Premium : aucune publicité (${JSON.stringify(s && { p: s.premium, b: s.banniere })})`);
    if (errs.length > e0) { ko++; pub.push('✗ erreurs JavaScript pendant les publicités : ' + errs.slice(e0).join(' | ')); }
  } catch (e) { ko++; pub.push('✗ publicités : ' + e.message); }
  try { await page.evaluate(() => { localStorage.removeItem('natif.testeur'); localStorage.removeItem('natif.premium'); }); } catch (e) {}
  res.push(pub.join('\n'));
  try {
    await page.evaluate(async () => {
      const C = window.Capacitor.Plugins.Contenu; localStorage.removeItem('natif.essai');
      await window.Capacitor.Plugins.Preferences.remove({ key: 'contenu.etat' });
      await C.activer({ version: 'paquet' });
      for (const v of (await C.etat()).versions) await C.supprimer({ version: v }).catch(() => {});
    });
  } catch (e) {}
  maj = maj.join('\n');
  res.push(maj);
  const rapport = [...res, `images chargées sur la fiche Infernus : ${img[0]}/${img[1]}`, `erreurs JavaScript : ${errs.length}`, ...errs.slice(0, 10)].join('\n');
  fs.writeFileSync(`${OUT}/rapport.txt`, rapport); console.log(rapport);
  await dev.close(); process.exit(ko || errs.length || (img[1] && img[0] < img[1]) ? 1 : 0);
})();
