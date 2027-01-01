'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {exportText,parse,plan,restore} = require('./gf-sauvegarde.js');
class Storage {
  constructor(values={}) { this.m = new Map(Object.entries(values)); }
  getItem(k) { return this.m.get(k) ?? null; }
  setItem(k,v) { this.m.set(k,v); }
  removeItem(k) { this.m.delete(k); }
}
const data = {'lg:missions':['prologue'],'lg:done':['guide-1'],'lg:carte-trouves':['repere-1','possede:veh:auto~1','possede:vinfo:auto~1|garage-2||1730000000000'],'lg:favs':[{id:'auto',t:'Voiture',type:'vehicule',u:'vehicules/auto/',i:'car',c:'#19d3e3',ts:42}],'gf:epingles':['vehicule:auto'],'gf:etapes':{'guide-1':2},'gf:obj':{'mission-1':[0,2]},'gf:profil':{p:'Émile',av:2,ban:1},'gf:vedette':'auto'};
const backup = d => JSON.stringify({format:'gf-facile-local-v1',donnees:d});
const storage = d => new Storage(Object.fromEntries(Object.entries(d).map(([k,v])=>[k,JSON.stringify(v)])));
test('export sélectif et restauration exacte',()=>{ const s=storage({...data,'lg:sb':'secret','lg:sb-uid':'secret','gf:ea-maj':{profil:0},'gf:hist':['privé']}); const b=exportText(s); assert.deepEqual(parse(b),data); const d=new Storage(); assert.equal(restore(d,b),9); assert.deepEqual(parse(exportText(d)),data); assert.equal(restore(d,b),0); });
test('rubrique vide initialisée peut être restaurée',()=>{ const s=storage({'lg:missions':[]}); assert.equal(restore(s,backup({'lg:missions':['a']})),1); });
test('conflit bloque toutes les écritures',()=>{const s=storage({'lg:missions':['autre']});assert.throws(()=>restore(s,backup(data)),/progression existante/);assert.equal(s.m.size,1);assert.deepEqual(parse(exportText(s)),{'lg:missions':['autre']});});
test('refuse un format ancien ou invalide',()=>{for(const t of ['{','null','{}',JSON.stringify({format:'ancien',donnees:data}),'x'.repeat(2000001)])assert.throws(()=>parse(t));});
test('refuse les clés hors liste y compris jetons',()=>{ for(const k of ['lg:sb','gf:hist','__proto__','constructor']) assert.throws(()=>parse(backup({[k]:[]}))); });
test('refuse liens, CSS ou identifiants injectés',()=>{for(const patch of [{u:'javascript:alert(1)'},{u:'../x'},{u:'foo//bar'},{u:'foo/%2e%2e/'},{c:'red"><img src=x>'},{id:'a" onfocus="x'},{i:'<svg>'},{id:'__proto__'},{t:'<script>'}])assert.throws(()=>parse(backup({'lg:favs':[{...data['lg:favs'][0],...patch}]})));});
test('refuse un profil ou des objectifs non valides',()=>{ for(const d of [{'gf:profil':{av:99}},{'gf:profil':{p:'<img>'}},{'gf:obj':{'constructor':[1]}},{'gf:etapes':{'a':-1}},{'lg:missions':[null]},{'lg:carte-trouves':['possede:vinfo:__proto__||||']}])assert.throws(()=>parse(backup(d))); });
test('restauration annule les écritures précédentes après une erreur de quota',()=>{const s=storage({'lg:missions':[]});const before=[...s.m]; const set=s.setItem.bind(s);s.setItem=(k,v)=>{if(k==='lg:done')throw Error('quota');set(k,v);};assert.throws(()=>restore(s,backup(data)),/annulée/);assert.deepEqual([...s.m],before);});
test('export refuse localStorage corrompu',()=>{const s=new Storage({'lg:missions':'{'});assert.throws(()=>exportText(s),/illisibles/);});
test('plan ne modifie aucun stockage',()=>{const s=new Storage();assert.equal(plan(s,backup(data)).changes.length,9);assert.equal(s.m.size,0);});
test('parcours interface simulé : exporter, vérifier, restaurer, invalider une vérification',()=>{
  const vm=require('node:vm'), fs=require('node:fs');
  const handlers={}, elements={};
  const get=id=>elements[id]??(elements[id]={value:'',disabled:true,focus(){},select(){},addEventListener(ev,fn){handlers[id+':'+ev]=fn;}});
  const localStorage=storage(data);
  vm.runInNewContext(fs.readFileSync(require.resolve('./gf-sauvegarde.js'),'utf8'),{document:{getElementById:get},localStorage});
  handlers['generer:click']();
  const b=get('export').value;
  assert.deepEqual(parse(b),data);
  localStorage.m.clear();
  get('importer').value=b;handlers['importer:input']();handlers['verifier:click']();
  assert.equal(get('restaurer').disabled,false);
  handlers['importer:input']();assert.equal(get('restaurer').disabled,true);
  handlers['restaurer:click']();assert.equal(localStorage.m.size,0);
  handlers['verifier:click']();handlers['restaurer:click']();
  assert.deepEqual(parse(exportText(localStorage)),data);assert.equal(get('restaurer').disabled,true);
});
