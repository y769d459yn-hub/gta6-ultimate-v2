// Captures des stores sur l'émulateur Android (vraie appli installée, rendu de l'appareil via adb) :
// 6 écrans × 3 formats Google Play (téléphone 9:16, tablettes 7" et 10"). Barre d'état en mode démo (9:41, batterie pleine).
// L'écran de bienvenue (première ouverture) est passé comme le ferait l'utilisateur (clé gf:bienvenue).
const { _android } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const OUT = process.argv[2]; const sh = (c) => execSync('adb shell ' + c, { stdio: ['ignore', 'pipe', 'ignore'] }).toString();
const ROUTES = [['1-accueil', 'index.html#/'], ['2-carte', 'carte/index.html'], ['3-missions', 'index.html#/missions'], ['4-collections', 'index.html#/collections'], ['5-astuces', 'index.html#/astuces'], ['6-profil', 'index.html#/profil']];
const FORMATS = [['telephone', '1080x1920', 420], ['tablette-7', '1200x1920', 320], ['tablette-10', '1600x2560', 320]];
// fenêtre système « … isn't responding » (émulateur surchargé) : touche « Wait » ; la capture est refusée si elle reste affichée
const fenetreSysteme = () => { try { execSync('adb shell uiautomator dump /sdcard/ui.xml', { stdio: 'ignore', timeout: 30000 }); return execSync('adb shell cat /sdcard/ui.xml', { timeout: 15000 }).toString(); } catch (e) { return ''; } };
const fermerANR = async () => { for (let i = 0; i < 4; i++) { const x = fenetreSysteme(); if (!/isn.t responding|ne répond pas/i.test(x)) return true;
  const m = x.match(/text="(?:Wait|Attendre)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/); if (m) sh(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`); await new Promise((r) => setTimeout(r, 3000)); } return false; };
const taille = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
(async () => {
  const [dev] = await _android.devices(); if (!dev) throw new Error('émulateur introuvable');
  ['settings put global sysui_demo_allowed 1', 'am broadcast -a com.android.systemui.demo -e command enter', 'am broadcast -a com.android.systemui.demo -e command clock -e hhmm 0941',
    'am broadcast -a com.android.systemui.demo -e command battery -e level 100 -e plugged false', 'am broadcast -a com.android.systemui.demo -e command network -e wifi show -e level 4 -e mobile hide',
    'am broadcast -a com.android.systemui.demo -e command notifications -e visible false', 'settings put global hide_error_dialogs 1'].forEach(sh);
  const page = async () => { const wv = await dev.webView({ pkg: 'fr.gta6facile.app' }, { timeout: 60000 }); return wv.page(); };
  let p = await page(); let base = new URL(p.url()).origin + '/';
  await p.goto(base + 'index.html'); await p.evaluate(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); }); await p.reload(); await p.waitForTimeout(3000);
  let ko = 0;
  for (const [nom, dim, dpi] of FORMATS) {
    fs.mkdirSync(`${OUT}/${nom}`, { recursive: true }); sh(`wm size ${dim}`); sh(`wm density ${dpi}`);
    await new Promise((r) => setTimeout(r, 6000)); p = await page(); base = new URL(p.url()).origin + '/'; // l'activité peut être recréée
    for (const [n, r] of ROUTES) {
      await p.goto(base + r); await p.waitForTimeout(r.startsWith('carte') ? 7000 : 3500);
      const libre = await fermerANR(); if (!libre) { ko++; console.log(`✗ ${nom}/${n} : fenêtre système impossible à fermer`); }
      const f = `${OUT}/${nom}/${n}.png`; fs.writeFileSync(f, await dev.screenshot());
      const [w, h] = taille(f); const ok = `${w}x${h}` === dim; if (!ok) ko++;
      console.log(`${ok ? '✓' : '✗'} ${nom}/${n} ${w}x${h} — ${await p.title()} ${p.url().split('/').slice(3).join('/')}`);
    }
  }
  sh('wm size reset'); sh('wm density reset');
  // contrôle de la barre d'état en thème clair puis sombre du système (écran de l'émulateur à sa taille d'origine)
  fs.mkdirSync(`${OUT}/controle`, { recursive: true });
  for (const [m, nom] of [['no', 'clair'], ['yes', 'sombre']]) {
    sh(`cmd uimode night ${m}`); await new Promise((r) => setTimeout(r, 6000)); p = await page(); base = new URL(p.url()).origin + '/';
    await p.goto(base + 'index.html#/profil'); await p.waitForTimeout(3500); await fermerANR();
    fs.writeFileSync(`${OUT}/controle/barre-${nom}.png`, await dev.screenshot()); console.log(`controle barre d'état : thème ${nom}`);
  }
  sh('cmd uimode night no'); sh('am broadcast -a com.android.systemui.demo -e command exit');
  await dev.close(); process.exit(ko ? 1 : 0);
})().catch((e) => { console.log('::error::captures Android : ' + e.message); process.exit(1); });
