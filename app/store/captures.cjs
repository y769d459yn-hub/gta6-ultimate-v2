// Captures d'écran des stores (iPhone 6,9", iPad 13", Android) : pages sans image Rockstar.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
// Usage : node app/store/captures.cjs (après node scripts/app-bundle.mjs) ; Playwright requis
const W = require('path').join(__dirname, '..', 'www'), OUT = require('path').join(__dirname, 'captures');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(W, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(8793);
const PAGES = (process.env.PAGES || 'carte/index.html,missions/index.html,astuces/index.html,collection/meditation/index.html,codes/index.html,compte/index.html').split(',');
const APP = [['iphone-6.9', 440, 956, 3, true], ['ipad-13', 1032, 1376, 2, true], ['android', 360, 640, 3, true]];
(async () => {
  const b = await chromium.launch();
  for (const [nom, w, h, dpr, mob] of APP) {
    if (process.env.APP && !process.env.APP.split(',').includes(nom)) continue;
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mob && w < 900, hasTouch: true });
    await c.route(/goatcounter|supabase\.co|gta6facile\.fr/, (r) => r.abort());
    const p = await c.newPage();
    for (const [i, u] of PAGES.entries()) {
      await p.goto('http://localhost:8793/' + u); await p.waitForTimeout(u.startsWith('carte') ? 5000 : 1800);
      await p.screenshot({ path: `${OUT}/${nom}-${i + 1}-${u.split('/')[0]}.png` });
    }
    await c.close();
  }
  await b.close(); process.exit(0);
})();
