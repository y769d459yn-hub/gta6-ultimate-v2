const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const S='/tmp/claude-0/-home-user-gta6-ultimate-v2/bf3bf64c-96c9-50d3-a6df-9398252e8f80/scratchpad';
const RAW=S+'/store-v3/raw', OUT=S+'/store-v3/final', A=S+'/wt-pub/app/www/assets';
fs.mkdirSync(OUT,{recursive:true});
const V=process.env.VEH||'3-vehicules-A';
const textes=[['1-carte','EXPLORE TOUT LEONIDA','Des milliers de repères, même hors ligne','carte'],['2-missions','NE RATE AUCUNE MISSION','Solutions et suivi pas à pas','missions'],[V,'TROUVE LES VÉHICULES RARES','Emplacements et fiches détaillées','vehicules'],['4-astuces','DÉCOUVRE LES SECRETS','Astuces et butins cachés','secrets'],['5-collection','COMPLÈTE TES COLLECTIONS','Suis chaque objet trouvé','collections'],['6-compte','TON AVENTURE, PARTOUT','Gratuit et sans publicité','compte']];
const formats=[['iphone-6.9',1320,2868],['ipad-13',2064,2752],['android',1080,1920]];
const f64=(f)=>fs.readFileSync(A+'/'+f).toString('base64');
const FONTS=`@font-face{font-family:A;src:url(data:font/woff2;base64,${f64('anton-latin.woff2')})}@font-face{font-family:I;src:url(data:font/woff2;base64,${f64('inter-latin-var.woff2')})}`;
(async()=>{const b=await chromium.launch();
for(const [f,w,h] of formats){ if(process.env.APP&&!process.env.APP.split(',').includes(f))continue;
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
 for(const [i,[k,t1,t2,slug]] of textes.entries()){
  const src=path.join(RAW,`${f}-${k}.png`); const dims=await (async()=>{const {execSync}=require('child_process');return execSync(`python3 -c "from PIL import Image;print(*Image.open('${src}').size)"`).toString().trim().split(' ').map(Number);})();
  const img='data:image/png;base64,'+fs.readFileSync(src).toString('base64');
  const top=Math.round(h*(f==='ipad-13'?0.165:0.185)), bas=Math.round(h*0.035), bord=Math.round(w*(f==='ipad-13'?0.012:0.018));
  const dispo=h-top-bas-2*bord; let cw=Math.round(dispo*dims[0]/dims[1]); cw=Math.min(cw,Math.round(w*0.86)); const ch=Math.round(cw*dims[1]/dims[0]);
  const rad=Math.round(cw*(f==='ipad-13'?0.035:0.1));
  await p.setContent(`<style>${FONTS}
  *{box-sizing:border-box}html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;font-family:I;background:#0b0b1e}
  .bg{position:absolute;inset:0;background:
    radial-gradient(60% 35% at 85% 8%,rgba(255,120,200,.55),transparent 70%),
    radial-gradient(55% 30% at 5% 95%,rgba(0,229,255,.38),transparent 70%),
    radial-gradient(40% 25% at 100% 70%,rgba(0,229,255,.18),transparent 70%),
    linear-gradient(168deg,#ff2e88 0%,#c22bd8 26%,#6a2cff 52%,#26145e 78%,#0b0b1e 100%)}
  .sun{position:absolute;left:50%;top:${Math.round(top+ch*0.02)}px;width:${Math.round(w*0.9)}px;height:${Math.round(w*0.9)}px;transform:translateX(-50%);border-radius:50%;
    background:repeating-linear-gradient(180deg,transparent 0 ${Math.round(w*0.028)}px,rgba(11,11,30,.55) ${Math.round(w*0.028)}px ${Math.round(w*0.036)}px),linear-gradient(180deg,#ffd36b 0%,#ff6aa8 45%,#c22bd8 100%);opacity:.32;filter:blur(1px)}
  .grid{position:absolute;left:-20%;right:-20%;bottom:0;height:32%;background:
    repeating-linear-gradient(90deg,rgba(0,229,255,.22) 0 2px,transparent 2px ${Math.round(w*0.06)}px),repeating-linear-gradient(180deg,rgba(0,229,255,.22) 0 2px,transparent 2px ${Math.round(w*0.045)}px);
    transform:perspective(${Math.round(h*0.25)}px) rotateX(55deg);transform-origin:50% 100%;-webkit-mask:linear-gradient(transparent,#000 70%);mask:linear-gradient(transparent,#000 70%)}
  .t{position:absolute;top:${Math.round(top*0.17)}px;left:4%;right:4%;height:${Math.round(top*0.8)}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff}
  h1{font-family:A;font-weight:400;margin:0;line-height:1.02;letter-spacing:.5px;white-space:nowrap;text-shadow:0 0 ${Math.round(w*0.02)}px rgba(0,229,255,.55),0 ${Math.round(w*0.006)}px ${Math.round(w*0.02)}px rgba(40,0,60,.55)}
  .bar{width:${Math.round(w*0.12)}px;height:${Math.max(6,Math.round(w*0.007))}px;border-radius:9px;background:linear-gradient(90deg,#00e5ff,#7ff9ff);margin:${Math.round(top*0.05)}px 0 ${Math.round(top*0.045)}px;box-shadow:0 0 18px #00e5ff}
  p{font-weight:700;margin:0;color:#fff;opacity:.97;letter-spacing:.2px;white-space:nowrap}
  .dev{position:absolute;left:50%;top:${top}px;transform:translateX(-50%);width:${cw+2*bord}px;height:${ch+2*bord}px;border-radius:${rad+bord}px;background:#0d0d16;padding:${bord}px;
    box-shadow:0 0 0 ${Math.max(2,Math.round(bord*0.18))}px rgba(255,255,255,.18),0 0 ${Math.round(w*0.05)}px rgba(0,229,255,.35),0 ${Math.round(w*0.03)}px ${Math.round(w*0.08)}px rgba(0,0,0,.55)}
  .dev img{display:block;width:${cw}px;height:${ch}px;border-radius:${rad}px}</style>
  <div class=bg></div><div class=sun></div><div class=grid></div>
  <div class=t><h1 id=h>${t1}</h1><div class=bar></div><p id=s>${t2}</p></div>
  <div class=dev><img src="${img}"></div>
`);
  await p.evaluate(async([mh,sh,ms,ss])=>{await document.fonts.ready;const fit=(el,max,st)=>{let z=st;el.style.fontSize=z+'px';while(el.scrollWidth>max&&z>10){z-=2;el.style.fontSize=z+'px';}};fit(document.getElementById('h'),mh,sh);fit(document.getElementById('s'),ms,ss);},[Math.round(w*0.92),Math.round(Math.min(w*0.11,top*0.42)),Math.round(w*0.9),Math.round(Math.min(w*0.05,top*0.16))]);
  await p.waitForTimeout(150); await p.screenshot({path:path.join(OUT,`${f}-${i+1}-${slug}.png`)});}
 await p.close();}
await b.close();})();
