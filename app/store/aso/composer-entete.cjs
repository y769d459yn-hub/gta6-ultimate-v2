// Ressources « En-tête et résultats de recherche » (App Store Connect, iOS/iPadOS 27) : PNG sans transparence.
// Zones sûres d'Apple : l'essentiel (logo, titre) reste dedans ; les écrans réels de l'appli débordent en décor.
// Usage : node app/store/aso/composer-entete.cjs <captures brutes> <app/www> <sortie>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [RAW, WWW, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const LOGO = path.resolve(__dirname, '..', 'icone-app-store-1024.png'), u = (f) => 'file://' + f;
// [nom, largeur, hauteur, zone sûre x, y, l, h] en pixels finaux (rendu à l'échelle 1/2, puis ×2)
const R = [['entete-3840x1646', 3840, 1646, 1097, 493, 1646, 661], ['recherche-3840x2560', 3840, 2560, 836, 765, 2168, 1030], ['universel-5244x2950', 5244, 2950, 1921, 660, 1402, 962]];
const FONTS = `@font-face{font-family:A;src:url(${u(WWW + '/assets/anton-latin.woff2')})}@font-face{font-family:I;src:url(${u(WWW + '/assets/inter-latin-var.woff2')});font-weight:100 900}@font-face{font-family:IT;src:url(${u(WWW + '/assets/inter-tight-latin-var.woff2')});font-weight:100 900}`;
function html([, W, H, zx, zy, zl, zh], guide) {
  W /= 2; H /= 2; zx /= 2; zy /= 2; zl /= 2; zh /= 2;
  const t = Math.min(zh * 0.2, zl * 0.085), ph = H * 0.92, pw = ph * 390 / 844; // écrans : hauteur ~ 92 % de l'image
  const tel = (id, x, y, r, s, o) => `<div class="tel" style="left:${x}px;top:${y}px;transform:rotate(${r}deg) scale(${s});opacity:${o}"><img src="${u(`${RAW}/iphone-${id}.png`)}"></div>`;
  const cx = zx + zl / 2, gauche = zx - pw * 0.55, droite = zx + zl - pw * 0.45;
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}*{margin:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#04070A;color:#fff;font-family:I}
.bg{position:absolute;inset:0;background:radial-gradient(40% 60% at 50% 50%,#12EBD02e,transparent 70%),radial-gradient(60% 80% at 0% 100%,#0B3B39,transparent 70%),radial-gradient(60% 80% at 100% 0%,#0B3B39aa,transparent 70%),#04070A}
.map{position:absolute;inset:-60px;background:url(${u(`${RAW}/ipad-1-carte.png`)}) center/cover;filter:blur(22px) saturate(.5) brightness(.25)}
.tel{position:absolute;width:${pw}px;height:${ph}px;border-radius:${pw * 0.13}px;padding:${pw * 0.025}px;background:#0B0F14;box-shadow:0 0 0 1.5px #2B3540,0 30px 80px #000c,0 0 70px #12EBD026;transform-origin:center}
.tel img{width:100%;height:100%;border-radius:${pw * 0.11}px;display:block}
.voile{position:absolute;inset:0;background:radial-gradient(${zl * 0.75}px ${zh * 0.85}px at ${cx}px ${zy + zh / 2}px,#04070Af2 35%,#04070A99 65%,transparent 100%)}
.z{position:absolute;left:${zx}px;top:${zy}px;width:${zl}px;height:${zh}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:${t * 0.28}px}
.z img{width:${t * 1.5}px;height:${t * 1.5}px;border-radius:24%;box-shadow:0 0 0 1px #ffffff26,0 0 40px #12EBD055}
h1{font:900 italic ${t}px/1 IT;letter-spacing:-.02em;white-space:nowrap}h1 em{color:#12EBD0;font-style:italic;text-shadow:0 0 30px #12EBD066}
p{font:600 ${t * 0.34}px/1.3 I;color:#B8C6CF;white-space:nowrap}
.g{position:absolute;left:${zx}px;top:${zy}px;width:${zl}px;height:${zh}px;outline:2px dashed #ff3b6b;display:${guide ? 'block' : 'none'}}
</style><div class="bg"></div><div class="map"></div>
${tel('5-missions', gauche - pw * 0.75, H * 0.12, -8, 0.9, 0.55)}${tel('1-carte', gauche, H * 0.04, -4, 1, 0.9)}
${tel('3-codes', droite, H * 0.04, 4, 1, 0.9)}${tel('7-profil', droite + pw * 0.75, H * 0.12, 8, 0.9, 0.55)}
<div class="voile"></div>
<div class="z"><img src="${u(LOGO)}"><h1>GTA 6 <em>Facile</em></h1><p>Carte interactive, missions, codes et secrets</p><p style="font-weight:500;opacity:.75">Guide de fan non officiel · Gratuit · Sans publicité</p></div><div class="g"></div>`;
}
(async () => {
  const b = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  for (const r of R) for (const guide of [false, true]) {
    const p = await b.newPage({ viewport: { width: r[1] / 2, height: r[2] / 2 }, deviceScaleFactor: 2 });
    const f = path.join(OUT, 'tmp.html'); fs.writeFileSync(f, html(r, guide));
    await p.goto(u(f)); await p.evaluate(() => document.fonts.ready); await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, `${r[0]}${guide ? '-zone-sure' : ''}.png`) }); await p.close(); fs.unlinkSync(f);
  }
  await b.close(); console.log('ok');
})();
