// lot 4 : photos des galeries, données GTABase, cartes groupées (id|alt), mémoire
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const S='/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad',W=S+'/wt-ui/app/www';
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',jpg:'image/jpeg'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(W,p),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':T[p.split('.').pop()]||'application/octet-stream'});r.end(d);});}).listen(8797);
const L='http://localhost:8797/';
const UD=JSON.parse(fs.readFileSync(W+'/assets/ui-donnees.json'));
(async()=>{const b=await chromium.launch();const R={};
 const c=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true});const errs=[],ext=new Set();
 await c.route(u=>!u.href.startsWith(L),r=>{ext.add(new URL(r.request().url()).host);r.abort();});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.url().startsWith(L)&&r.status()>=400)errs.push(r.status()+' '+r.url())});
 const cdp=await c.newCDPSession(p);await cdp.send('Performance.enable');
 const tas=async()=>Math.round((await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize').value/1e6*10)/10;
 const ls=(k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
 // 1. galerie : vignettes 480 px, chargées
 await p.goto(L+'index.html#/vehicules');await p.waitForSelector('.grid .vc');
 R.cartes=await p.$$eval('.grid .vc',x=>x.length);
 for(let y=0;y<30;y++){await p.evaluate(()=>window.scrollBy(0,1500));await p.waitForTimeout(120);}
 await p.waitForTimeout(800);
 R.galerie=await p.$$eval('.grid .vc img',x=>({imgs:x.length,vg:x.filter(i=>i.getAttribute('src').startsWith('assets/vg/')).length,chargees:x.filter(i=>i.complete&&i.naturalWidth>0).length,cassees:x.filter(i=>i.complete&&i.naturalWidth===0).length,largeur:[...new Set(x.filter(i=>i.naturalWidth).map(i=>i.naturalWidth))].slice(0,3)}));
 R.tasGalerieMo=await tas();
 // 2. fiche avec photo du catalogue sans mini + stats GTABase (sans crédit NiaDB ni lien)
 const vs=UD.vehicules.find(v=>v.sg&&v.st&&v.nm)||UD.vehicules.find(v=>v.sg&&v.st);
 await p.goto(L+'index.html#/v/'+vs.s);await p.waitForTimeout(1200);
 R.ficheGB={s:vs.s,photo:await p.$eval('.fhero img, img',i=>i.naturalWidth).catch(()=>0),stats:await p.$$eval('.stats .bar, .stats .row, .stats li',x=>x.length),lienNiaDB:await p.$$eval('a[href*="meowdb"]',x=>x.length),lienGTABase:await p.$$eval('a[href*="gtabase"]',x=>x.length)};
 // 3. arme relevée sur GTABase : stats sans crédit NiaDB
 const ws=UD.armes.find(w=>w.sg);await p.goto(L+'index.html#/a/'+ws.id);await p.waitForTimeout(1000);
 R.armeGB={id:ws.id,stats:await p.$$eval('.stats',x=>x.length),lienNiaDB:await p.$$eval('a[href*="meowdb"]',x=>x.length),lienGTABase:await p.$$eval('a[href*="gtabase"]',x=>x.length)};
 // 4. cartes groupées id|alt
 const col=UD.collections.find(c=>c.ids.some(x=>x.includes('|')));const g=col.ids.find(x=>x.includes('|'));const [id,alt]=g.split('|');
 await p.evaluate(()=>localStorage.setItem('lg:carte-trouves','[]'));
 await p.goto(L+'index.html#/c/'+col.s);await p.waitForSelector(`[data-tr="${g}"]`);
 const cpt=async()=>p.$eval('.ut .sub, .ut small, header small',x=>x.textContent).catch(()=>'');
 R.groupe={col:col.s,g,avant:await cpt()};
 await p.click(`[data-tr="${g}"]`);await p.waitForTimeout(400);
 R.groupe.apresClic=await cpt();R.groupe.stock=(await ls('lg:carte-trouves'));
 await p.click(`[data-tr="${g}"]`);await p.waitForTimeout(400);R.groupe.apresDecoche=(await ls('lg:carte-trouves'));
 // trouvé depuis le site par l'identifiant alternatif : reconnu par l'appli
 await p.evaluate((a)=>localStorage.setItem('lg:carte-trouves',JSON.stringify([a])),alt);await p.reload();await p.waitForSelector(`[data-tr="${g}"]`);
 R.groupe.altReconnu=await p.$eval(`[data-tr="${g}"]`,b=>b.getAttribute('aria-pressed'));R.groupe.compteAlt=await cpt();
 await p.click(`[data-tr="${g}"]`);await p.waitForTimeout(300);R.groupe.altRetire=(await ls('lg:carte-trouves'));
 // page du site : même état
 await p.evaluate((a)=>localStorage.setItem('lg:carte-trouves',JSON.stringify([a])),alt);
 await p.goto(L+'collection/'+col.s+'/index.html');await p.waitForTimeout(1500);
 R.groupe.siteFait=await p.$eval(`li[data-id="${id}"]`,li=>li.className).catch(e=>'absent');
 // 5. profil et accueil : compteurs incluant le groupe
 await p.goto(L+'index.html#/collections');await p.waitForTimeout(800);R.collectionsTexte=(await p.$eval('.prog',x=>x.textContent).catch(()=>'')).slice(0,60);
 R.tasFinMo=await tas();
 R.errs=errs;R.ext=[...ext];console.log(JSON.stringify(R,null,1));await b.close();srv.close();})();
