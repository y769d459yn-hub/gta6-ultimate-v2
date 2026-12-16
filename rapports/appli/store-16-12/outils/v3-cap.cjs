const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const S='/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad', W=S+'/wt-pub/app/www', OUT=process.env.OUT||S+'/store-v3/raw';
fs.mkdirSync(OUT,{recursive:true});
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',jpg:'image/jpeg'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(W,p),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':T[p.split('.').pop()]||'application/octet-stream'});r.end(d);});}).listen(8795);
const L='http://localhost:8795/';
const APP={ 'iphone-6.9':[440,956,3], 'ipad-13':[834,1194,2.5], 'android':[412,915,2.625] };
const UID='00000000-0000-4000-8000-00000000d3e0';
const user={id:UID,aud:'authenticated',role:'authenticated',email:'joueur.demo@exemple.fr',app_metadata:{provider:'apple',providers:['apple']},user_metadata:{},created_at:'2026-12-01T10:00:00Z'};
const b64=(o)=>Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:UID,role:'authenticated',exp:2000000000})+'.x';
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean);
(async()=>{const b=await chromium.launch();
for(const [nom,[w,h,dpr]] of Object.entries(APP)){ if(process.env.APP&&!process.env.APP.split(',').includes(nom))continue;
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:w<900,hasTouch:true});
 const ext=[], fail=[];
 await c.route(u=>!u.href.startsWith(L),async r=>{const u=r.request().url();
   if(process.env.DEMO&&u.includes('supabase.co')){ // compte de démonstration : réponses simulées, aucun appel réel
     if(u.includes('/rpc/est_admin'))return r.fulfill({status:200,contentType:'application/json',body:'false'});
     if(u.includes('/rest/v1/espace')){const m=r.request().method(); if(m==='GET'){const obj=(r.request().headers()['accept']||'').includes('object');return r.fulfill({status:200,contentType:'application/json',body:obj?'{"donnees":{}}':'[{"donnees":{}}]'});} return r.fulfill({status:201,contentType:'application/json',body:'[]'});}
     if(u.includes('/auth/v1/user'))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(user)});
   }
   ext.push(u); r.abort();});
 const p=await c.newPage(); p.on('requestfailed',q=>{if(q.url().startsWith(L))fail.push(q.url())}); p.on('response',q=>{if(q.url().startsWith(L)&&q.status()>=400)fail.push(q.status()+' '+q.url())});
 await p.goto(L+'index.html'); await p.evaluate(([k,v,uid])=>{localStorage.setItem(k,v);localStorage.setItem('lg:sb-uid',uid);},['sb-shpzxvdubrqkastpvcgz-auth-token',JSON.stringify({access_token:jwt,token_type:'bearer',expires_in:3600,expires_at:2000000000,refresh_token:'demo',user}),UID]);
 const shot=async(n)=>{await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/${nom}-${n}.png`});};
 const run=(k)=>!ONLY.length||ONLY.includes(k);

 if(run('prep')){ await p.goto(L+'astuces/');await p.waitForTimeout(800);
  const as=await p.evaluate(()=>[...new Set([...document.querySelectorAll('a[href*="astuces/"]')].map(a=>a.getAttribute('href')).filter(h=>/astuces\/[a-z0-9-]+\/index\.html$/.test(h)))].slice(0,40));
  let n=0; for(const h of as){ if(n>=11)break; await p.goto(new URL(h,L+'astuces/').href);await p.waitForTimeout(300);
    const ok=await p.evaluate((n)=>{const d=document.querySelector('[data-done]');if(!d)return false;d.click();if(n%3===0){const f=document.querySelector('[data-fav]');if(f)f.click();}return true;},n); if(ok)n++; }
  for(const v of ['granforma-zorrusso','albany-alpha']){await p.goto(L+'vehicules/'+v+'/');await p.waitForTimeout(300);await p.evaluate(()=>{const f=document.querySelector('[data-fav]');if(f)f.click();});}
  const vs=fs.readdirSync(W+'/vehicules').filter(d=>fs.existsSync(W+'/vehicules/'+d+'/index.html')).filter((_,i)=>i%41===5).slice(0,7);
  await p.evaluate((vs)=>{const k='lg:carte-trouves';const s=new Set(JSON.parse(localStorage.getItem(k)||'[]'));vs.forEach(v=>s.add('possede:veh:'+v));localStorage.setItem(k,JSON.stringify([...s]));},vs);
  console.log('prep astuces faites',n,'garage',vs.length); }
 // 2 missions : on coche les premières missions
 if(run('missions')){await p.goto(L+'missions/');await p.waitForTimeout(1200);
  await p.evaluate(()=>{[...document.querySelectorAll('[data-mdone]')].slice(0,Number(14)).forEach(b=>b.click());});
  await p.waitForTimeout(500); await p.evaluate(()=>{const e=document.querySelector('[data-missions] [data-search]')||document.querySelector('[data-search]');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110);}); await shot('2-missions');}
 // 5 collection flamants
 if(run('collection')){await p.goto(L+'collection/flamants-roses/');await p.waitForTimeout(1200);
  const ids=await p.evaluate(()=>[...document.querySelectorAll('.col-it')].map(l=>l.dataset.id));
  await p.evaluate((ids)=>{const k='lg:carte-trouves';const s=new Set(JSON.parse(localStorage.getItem(k)||'[]'));ids.forEach(i=>s.add(i));localStorage.setItem(k,JSON.stringify([...s]));},ids.filter((_,i)=>i%3!==2).slice(0,64));
  await p.reload();await p.waitForTimeout(1200);
  await p.evaluate(()=>{const e=document.querySelector('[data-col-bar]')||document.querySelector('[data-col]');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-170);}); await p.waitForTimeout(1500); await shot('5-collection');}
 // 1 carte
 if(run('carte')){await p.goto(L+'carte/');await p.waitForTimeout(3000);
  for(const k of (process.env.CATS||'').split(',').filter(Boolean))await p.click(`.atp-chip[data-cat=${k}]`,{timeout:3000}).catch(()=>{});
  if(process.env.ALL){await p.evaluate(()=>document.querySelector('[data-all]').click());}
  await p.waitForTimeout(800); if(process.env.FERMER)await p.click('.pn-x').catch(()=>{});
  if(process.env.LBL){await p.evaluate((t)=>{const l=[...document.querySelectorAll('.at-lbl')].find(x=>x.textContent.trim()===t);if(l)l.click();},process.env.LBL);await p.waitForTimeout(900);await p.click('.pn-x').catch(()=>{});}
  for(let i=0;i<Number(process.env.ZOOM||1);i++){await p.click('[data-z=in]');await p.waitForTimeout(700);}
  await p.waitForTimeout(2500); await shot('1-carte'+(process.env.SUF||''));}
 if(run('vehicules')){await p.goto(L+'vehicules/');await p.waitForTimeout(1800);
  await p.evaluate(()=>{const h=[...document.querySelectorAll('h2,h3')].find(x=>/Supercars/.test(x.textContent));if(h)window.scrollTo(0,h.getBoundingClientRect().top+scrollY-(innerWidth>900?220:120));});await p.waitForTimeout(1500);await shot('3-vehicules-A');
  await p.goto(L+'carte/');await p.waitForTimeout(2500);await p.click('.atp-chip[data-cat=vehicules]');await p.waitForTimeout(1200);await p.click('.pn-tg').catch(()=>{});await p.waitForTimeout(1000);await shot('3-vehicules-B');}
 if(run('astuces')){await p.goto(L+(process.env.AST||'astuces/caches-argent/'));await p.waitForTimeout(1800);await shot('4-astuces');}
 if(run('compte')){await p.goto(L+'compte/');await p.waitForTimeout(3500);await shot('6-compte');}
 console.log(nom,'externes bloqués:',[...new Set(ext)].length,[...new Set(ext)].slice(0,4),'échecs locaux:',fail.slice(0,5));
 await c.close();}
await b.close();srv.close();process.exit(0);})();
