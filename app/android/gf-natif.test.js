'use strict';
// Test du JS réellement préparé ; simulation du pont natif, pas un appareil.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = process.env.GF_WWW;
if (!root) throw new Error('GF_WWW doit pointer vers la copie Android préparée.');
const code = fs.readFileSync(path.join(root,'assets/natif.js'),'utf8');
function simulate(native, pathname='/index.html', hash='#/missions') {
  const calls = [], listeners = {}, docListeners = {};
  const location = {origin:'https://localhost', pathname, hash, href:'https://localhost'+pathname+hash};
  const guard = new Proxy({}, {get(_,key){throw Error('Pont interdit : '+key);}});
  const allowed = {
    App:{addListener(k,f){calls.push(k);listeners[k]=f;},exitApp(){calls.push('exit');},getInfo:async()=>({version:'test'})},
    Share:{share:async(d)=>{calls.push(d);}},
    SplashScreen:{hide(){calls.push('splash');}},
    StatusBar:{setStyle(){calls.push('style');},setBackgroundColor(){calls.push('background');}}
  };
  const ctx = {
    URL, DOMException, location, navigator:{}, history:{back(){calls.push('back');}},
    document:{title:'GF Facile',readyState:'complete',
      documentElement:{classList:{add(x){calls.push(x);}}},
      head:{appendChild(){}}, createElement(){return {}}, querySelector(){return null;},
      querySelectorAll(){return []},addEventListener(k,f){(docListeners[k] ||= []).push(f);}},
    fetch(){throw Error('Aucun réseau durant le démarrage simulé');},requestAnimationFrame(){},
    addEventListener(){},setTimeout(){},
    Capacitor:{isNativePlatform:()=>native,getPlatform:()=> 'android',
      Plugins:new Proxy(allowed,{get(o,k){return k in o ? o[k] : guard;}})}
  };
  ctx.window=ctx;
  vm.runInNewContext(code,ctx);
  return {calls,listeners,docListeners,ctx};
}
test('aucune passerelle distante ni bibliothèque inutilisée dans le paquet',()=>{
  for(const s of ['P.Contenu','natifContenu','supabase','goatcounter','P.Browser','compterOuverture','signInWithOAuth']) assert.ok(!code.includes(s),s);
  for(const f of ['supabase.min.js','carte.js','appli-carte.js','contenu-manifeste.json','contenu-regles.json']) assert.ok(!fs.existsSync(path.join(root,'assets',f)),f);
});
test('démarrage navigateur sans pont natif',()=>{
  const {calls,ctx}=simulate(false);
  assert.ok(calls.includes('est-appli'));
  assert.ok(!calls.includes('backButton'));
  assert.equal(ctx.natifContenu,undefined);
});
test('démarrage Android simulé, retour et partage préservés',async()=>{
  const {calls,listeners,ctx}=simulate(true);
  for(const k of ['est-android','splash','style','background','backButton']) assert.ok(calls.includes(k),k);
  assert.deepEqual(Object.keys(listeners),['backButton']);
  listeners.backButton({canGoBack:true}); assert.ok(calls.includes('back'));
  await ctx.navigator.share({url:'https://localhost/missions/index.html',text:'Partager'});
  assert.equal(calls.at(-1).url,'https://gta6facile.fr/missions/');
});
test('retour Android simulé depuis accueil',()=>{
  const {calls,listeners}=simulate(true,'/index.html','#/');
  listeners.backButton({canGoBack:true});
  assert.ok(calls.includes('exit'));
  assert.ok(!calls.includes('back'));
});
