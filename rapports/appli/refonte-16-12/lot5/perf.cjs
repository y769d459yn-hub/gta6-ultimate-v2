const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const W='/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad/wt-ui/app/www';
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',jpg:'image/jpeg'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(W,p),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':T[p.split('.').pop()]||'application/octet-stream'});r.end(d);});}).listen(8801);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true});const p=await c.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
const cdp=await c.newCDPSession(p);await cdp.send('Performance.enable');const tas=async()=>Math.round((await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize').value/1e5)/10;
const R={};
for(const [n,u,sel] of [['vehicules','#/vehicules','.grid .vc img'],['armes','#/armes','.grid .vc img']]){
 const t0=Date.now();await p.goto('http://localhost:8801/index.html'+u);await p.waitForSelector(sel);R[n+'_ms']=Date.now()-t0;
 for(let y=0;y<35;y++){await p.evaluate(()=>window.scrollBy(0,1500));await p.waitForTimeout(100);} await p.waitForTimeout(800);
 R[n]=await p.$$eval(sel,x=>({imgs:x.length,ok:x.filter(i=>i.complete&&i.naturalWidth>0).length,ko:x.filter(i=>i.complete&&i.naturalWidth===0).length,larg:[...new Set(x.map(i=>i.naturalWidth))].slice(0,4)}));R[n+'_tasMo']=await tas();}
for(const [s,id] of [['v','obey-8f-drafter'],['a','es9']]){await p.goto('http://localhost:8801/index.html#/'+s+'/'+id);await p.waitForTimeout(1000);R['fiche_'+s]=await p.$eval('.fh .ph img',i=>[i.naturalWidth,i.naturalHeight]);}
R.errs=errs;console.log(JSON.stringify(R));await b.close();srv.close();})();
