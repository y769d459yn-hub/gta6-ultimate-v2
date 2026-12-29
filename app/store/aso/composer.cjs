// Visuels App Store 1.0.2 : 8 visuels iPhone 6,9" (1320 × 2868) et iPad 13" (2064 × 2752), JPEG sans transparence.
// Chaque visuel = un écran réel de l'appli (captures-brutes.cjs) + un fragment d'interface réel ; décor original (dégradés,
// lignes) ; polices de l'appli (Anton, Inter, Inter Tight : licence OFL) ; logo GF de l'appli. Aucune image Rockstar.
// Usage : node app/store/aso/composer.cjs <captures brutes> <app/www> <sortie>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [RAW, WWW, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const LOGO = path.resolve(__dirname, '..', 'icone-app-store-1024.png');
const u = (f) => 'file://' + f;
// textes : chiffres relevés dans l'appli 1.0.2 (data/ui-donnees.json, data/carte.json), voir FICHE-APP-STORE-1.0.2.md
const V = [
  { id: '1-carte', t: ['Explore la', '<em>carte interactive</em>'], s: '9 199 repères à Leonida : filtres, recherche et objets trouvés', pills: ['Gratuit', 'Sans publicité', 'Hors connexion'] },
  { id: '2-vehicules', t: ['Découvre tous', 'les <em>véhicules</em>'], s: '362 fiches : où les trouver, comment les obtenir, caractéristiques', frag: ['raw', '2b-catalogue', 44, 352], fc: 'gauche' },
  { id: '3-codes', t: ['Maîtrise les', '<em>codes et astuces</em>'], s: '61 codes PS5 et Xbox, 65 astuces expliquées pas à pas', frag: ['frag-f3'], fc: 'droite' },
  { id: '4-armes', t: ['Complète', 'ton <em>arsenal</em>'], s: '99 armes : statistiques, prix et emplacements', frag: ['raw', '4b-armes', 6, 222], fc: 'gauche' },
  { id: '5-missions', t: ['Ne manque', 'aucune <em>mission</em>'], s: '109 étapes de l’histoire, 29 facultatives, et ta progression', frag: ['frag-f5'], fc: 'droite' },
  { id: '6-collections', t: ['Découvre tous', 'les <em>secrets</em>'], s: '96 secrets et 3 615 objets à collectionner, sur 21 types', frag: ['raw', '6b-secrets', 540, 160], fc: 'gauche' },
  { id: '7-profil', t: ['Garde ta', '<em>progression</em>'], s: 'Favoris, badges, profil personnalisé. Compte facultatif pour tous tes appareils', frag: ['frag-f7'], fc: 'droite' },
  { id: '8-horsligne', t: ['Ton guide', '<em>partout avec toi</em>'], s: 'Tout le guide est intégré à l’appli, même sans réseau', frag: ['frag-f8'], fc: 'gauche' },
];
const FONTS = `@font-face{font-family:A;src:url(${u(WWW + '/assets/anton-latin.woff2')})}@font-face{font-family:I;src:url(${u(WWW + '/assets/inter-latin-var.woff2')});font-weight:100 900}@font-face{font-family:IT;src:url(${u(WWW + '/assets/inter-tight-latin-var.woff2')});font-weight:100 900}`;
function html(v, dev) {
  const P = dev === 'iphone' ? { W: 440, H: 956, ecran: 390, eh: 844, larg: 318, haut: 0, titre: 48, sous: 17, r: 44, bez: 9, fl: 236 } : { W: 1032, H: 1376, ecran: 820, eh: 1180, larg: 770, haut: 0, titre: 92, sous: 27, r: 40, bez: 16, fl: 470 };
  const k = P.larg / P.ecran, hEcran = P.eh * k;
  const raw = (id) => u(`${RAW}/${dev}-${id}.png`);
  let frag = '';
  if (v.frag) {
    const [type, id, y0, h] = v.frag, kf = P.fl / 390;
    const img = type === 'raw' ? `<div class="fc" style="width:${P.fl}px;height:${h * kf}px"><img src="${u(`${RAW}/iphone-${id}.png`)}" style="width:${P.fl}px;margin-top:${-y0 * kf}px"></div>`
      : `<img class="fi" src="${u(`${RAW}/${type}.png`)}" style="width:${P.fl}px">`;
    frag = `<div class="frag ${v.fc}">${img}</div>`;
  }
  const pills = v.pills ? `<div class="pills">${v.pills.map((x) => `<span>${x}</span>`).join('')}</div>` : '';
  const fond = v.id === '1-carte' ? `<div class="mapbg" style="background-image:url(${raw(v.id)})"></div>` : '';
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}
*{margin:0;box-sizing:border-box}html,body{width:${P.W}px;height:${P.H}px;overflow:hidden;background:#04070A}
body{position:relative;font-family:I;color:#fff;-webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;background:radial-gradient(70% 45% at 15% 8%,#12EBD033,transparent 70%),radial-gradient(60% 40% at 95% 70%,#12EBD024,transparent 70%),radial-gradient(90% 60% at 50% 110%,#0B3B39,transparent 70%),#04070A}
.lignes{position:absolute;inset:0;opacity:.18}
.mapbg{position:absolute;inset:-40px;background-size:cover;background-position:center;filter:blur(18px) saturate(.5) brightness(.22)}
.tete{position:absolute;left:${P.W * 0.075}px;right:${P.W * 0.075}px;top:${dev === 'iphone' ? 44 : 60}px}
.marque{display:flex;align-items:center;gap:10px;font:700 ${dev === 'iphone' ? 13 : 17}px IT;letter-spacing:.14em;text-transform:uppercase;color:#9FB3BF;margin-bottom:${dev === 'iphone' ? 16 : 22}px}
.marque img{width:${dev === 'iphone' ? 30 : 40}px;height:${dev === 'iphone' ? 30 : 40}px;border-radius:24%;box-shadow:0 0 0 1px #ffffff1f}
h1{font:900 italic ${P.titre}px/1.02 IT;letter-spacing:-.025em}h1 span{display:block;white-space:nowrap;width:max-content;padding-right:.08em}
h1 em{font-style:italic;color:#12EBD0;text-shadow:0 0 26px #12EBD066}
p.s{margin-top:${dev === 'iphone' ? 14 : 18}px;font:500 ${P.sous}px/1.35 I;color:#B8C6CF;max-width:${dev === 'iphone' ? 360 : 760}px}
.pills{display:flex;gap:8px;margin-top:${dev === 'iphone' ? 14 : 18}px}.pills span{font:700 ${dev === 'iphone' ? 13 : 17}px IT;padding:6px 12px;border-radius:99px;border:1px solid #12EBD080;color:#12EBD0;background:#12EBD014}
.tel{position:absolute;left:50%;top:${P.haut}px;transform:translateX(-50%);width:${P.larg + 2 * P.bez}px;height:${hEcran + 2 * P.bez}px;border-radius:${P.r + P.bez}px;background:#0B0F14;padding:${P.bez}px;
  box-shadow:0 0 0 1.5px #2B3540,0 0 0 ${dev === 'iphone' ? 3 : 4}px #0B0F14,0 40px 90px #000000cc,0 0 90px #12EBD030}
.tel img{display:block;width:${P.larg}px;height:${hEcran}px;border-radius:${P.r}px}
.frag{position:absolute;z-index:5;bottom:${dev === 'iphone' ? 70 : 110}px;border-radius:18px;overflow:hidden;box-shadow:0 0 0 1.5px #12EBD0aa,0 24px 60px #000000e6,0 0 40px #12EBD040}
.frag.gauche{left:${dev === 'iphone' ? 14 : 36}px}.frag.droite{right:${dev === 'iphone' ? 14 : 36}px}
.fc{overflow:hidden}.fc img,.fi{display:block}
</style><div class="bg"></div>${fond}
<svg class="lignes" width="${P.W}" height="${P.H}" viewBox="0 0 ${P.W} ${P.H}">${Array.from({ length: 9 }, (_, i) => `<path d="M-20 ${120 + i * 38} C ${P.W * 0.3} ${60 + i * 44}, ${P.W * 0.6} ${200 + i * 30}, ${P.W + 20} ${90 + i * 46}" fill="none" stroke="#12EBD0" stroke-width=".6"/>`).join('')}</svg>
<div class="tete"><div class="marque"><img src="${u(LOGO)}">GTA 6 Facile</div><h1>${v.t.map((l) => `<span>${l}</span>`).join('')}</h1><p class="s">${v.s}</p>${pills}</div>
<div class="tel"><img src="${raw(v.id)}"></div>${frag}
<script>(() => { const h = document.querySelector('h1'), t = document.querySelector('.tete'); let f = ${P.titre};
  while ([...h.children].some((l) => l.getBoundingClientRect().width > t.clientWidth) && f > 20) { f -= 1; h.style.fontSize = f + 'px'; }
  document.querySelector('.tel').style.top = (t.getBoundingClientRect().bottom + ${dev === 'iphone' ? 26 : 34}) + 'px'; })();</script>`;
}
(async () => {
  const b = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  for (const [dev, W, H, dpr] of [['iphone', 440, 956, 3], ['ipad', 1032, 1376, 2]]) {
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
    for (const [i, v] of V.entries()) {
      if (process.env.SEULS && !process.env.SEULS.split(',').includes(String(i + 1))) continue;
      const f = path.join(OUT, `tmp-${dev}-${v.id}.html`); fs.writeFileSync(f, html(v, dev));
      await p.goto(u(f)); await p.evaluate(() => document.fonts.ready); await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(OUT, `${dev}-${String(i + 1).padStart(2, '0')}-${v.id.replace(/^\d-/, '')}.png`) }); fs.unlinkSync(f);
    }
    await p.close();
  }
  await b.close(); console.log('visuels :', fs.readdirSync(OUT).filter((x) => x.endsWith('.png')).length);
})();
