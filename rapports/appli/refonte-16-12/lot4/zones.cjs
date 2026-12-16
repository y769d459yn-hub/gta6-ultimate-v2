const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const W='/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad/wt-ui/app/www';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(W,p),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'application/octet-stream'});r.end(d);});}).listen(8799);
const UD=JSON.parse(fs.readFileSync(W+'/assets/ui-donnees.json'));
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const out=[];
await p.goto('http://localhost:8799/index.html');
for(const c of UD.collections){await p.goto('http://localhost:8799/index.html#/c/'+c.s);await p.waitForSelector('.chap');
 const z=await p.$$eval('.chap',x=>x.map(d=>[d.querySelector('.ct b').textContent.trim(),+d.querySelector('summary small').textContent.split('/')[1]]));
 const somme=z.reduce((n,x)=>n+x[1],0);out.push([c.s,c.ids.length,somme,z.length,z.filter(x=>/Autres|Emplacements/.test(x[0])).map(x=>x.join(':')).join(',')]);}
console.log(out.filter(o=>o[1]!==o[2]||o[4]).map(o=>o.join(' | ')).join('\n')||'tout concorde');console.log('collections',out.length,'erreurs',errs);await b.close();srv.close();})();
