// usage: node shot.cjs dev nom url [nom url...]  (dev: iphone|android|ipad|ipadpaysage)
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const S='/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad',W=S+'/wt-ui/app/www',OUT=S+'/lot5/shots';fs.mkdirSync(OUT,{recursive:true});
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',jpg:'image/jpeg'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(W,p),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':T[p.split('.').pop()]||'application/octet-stream'});r.end(d);});}).listen(8800);
const L='http://localhost:8800/';
const DEV={iphone:[440,956,2,true],android:[412,915,2,true],ipad:[1032,1376,2,false],ipadpaysage:[1376,1032,1,false]};
const [dev,...rest]=process.argv.slice(2);const [w,h,dpr,mob]=DEV[dev];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:mob,hasTouch:true});
 const ext=new Set(),errs=[];await c.route(u=>!u.href.startsWith(L),r=>{ext.add(new URL(r.request().url()).host);r.abort();});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.url().startsWith(L)&&r.status()>=400)errs.push(r.status()+' '+r.url())});
 await p.goto(L+'index.html');
 const UD=JSON.parse(fs.readFileSync(W+'/assets/ui-donnees.json'));const seed=[...UD.collections.flatMap((c,i)=>c.ids.slice(0,Math.ceil(c.ids.length*(i%3?0.25:0.6)))),'possede:arme:es9','possede:arme:verro','possede:veh:'+UD.vehicules[0].s];
 await p.evaluate((ids)=>{localStorage.setItem('lg:carte-trouves',JSON.stringify(ids));localStorage.setItem('lg:done',JSON.stringify(['argent-debut','preparer-installation','acheter-silencieux']));
  localStorage.setItem('lg:missions',JSON.stringify(['prologue-1']));},seed);
 const missIds=JSON.parse(fs.readFileSync(S+'/wt-ui/data/missions.json')).missions.slice(0,14).map(m=>m.id);
 await p.evaluate((ids)=>localStorage.setItem('lg:missions',JSON.stringify(ids)),missIds);
 for(let i=0;i<rest.length;i+=2){const [n,u]=[rest[i],rest[i+1]];const [url,act]=u.split('|');await p.goto(L+url);await p.waitForTimeout(1500);
  if(act)for(const a of act.split(';')){if(a.startsWith('click:'))await p.click(a.slice(6)).catch(e=>errs.push('click '+a));else if(a.startsWith('scroll:'))await p.evaluate(y=>window.scrollTo(0,+y),a.slice(7));else if(a.startsWith('wait:'))await p.waitForTimeout(+a.slice(5));else if(a.startsWith('eval:'))await p.evaluate(a.slice(5));}
  await p.waitForTimeout(600);await p.screenshot({path:`${OUT}/${dev}-${n}.png`});}
 console.log(JSON.stringify({dev,errs:errs.slice(0,8),ext:[...ext]}));await b.close();srv.close();})();
