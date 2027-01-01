const {test}=require('node:test');const assert=require('node:assert/strict');const C=require('./gf-carnet.js');
const id=n=>n.toString(16).padStart(32,'0');
const row=(n,category='missions',extra={})=>({id:id(n),category,title:'Entrée '+n,notes:'',done:false,capacity:category==='garages'?2:null,garageId:null,...extra});
const db=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('six rubriques originales, carnet initial vide',()=>{assert.equal(Object.keys(C.categories).length,6);assert.deepEqual(C.read(db()),[]);assert.deepEqual(C.stats([]),{count:0,done:0,vehicles:0,percent:0})});
test('création, édition et progression',()=>{let a=C.upsert([],row(1));a=C.upsert(a,row(1,'missions',{title:'Nouveau'}));assert.equal(a.length,1);a=C.setDone(a,id(1),true);assert.equal(a[0].title,'Nouveau');assert.equal(C.stats(a).percent,100)});
test('refuse changement de rubrique et ids dupliqués',()=>{assert.throws(()=>C.upsert([row(1)],row(1,'garages')));assert.throws(()=>C.validate([row(1),row(1)]))});
test('garage et occupation',()=>{let a=[row(1,'garages'),row(2,'vehicules',{done:true,garageId:id(1)})];assert.equal(C.occupancy(C.validate(a),id(1)),1);assert.equal(C.stats(a).vehicles,1);a=C.setDone(a,id(2),false);assert.equal(a[1].garageId,null);assert.equal(C.occupancy(a,id(1)),0)});
test('garage plein, capacité réduite, véhicule non obtenu',()=>{const g=row(1,'garages',{capacity:1}),v=row(2,'vehicules',{done:true,garageId:g.id});assert.throws(()=>C.upsert([g,v],row(3,'vehicules',{done:true,garageId:g.id})),/places/);assert.throws(()=>C.validate([g,{...v,done:false}]));assert.throws(()=>C.validate([{...g,capacity:0},v]));assert.throws(()=>C.upsert([row(1,'garages'),v,row(3,'vehicules',{done:true,garageId:g.id})],g),/places/)});
test('refuse garage absent ou mauvaise rubrique',()=>{assert.throws(()=>C.validate([row(2,'vehicules',{done:true,garageId:id(1)})]));assert.throws(()=>C.validate([row(1),row(2,'vehicules',{done:true,garageId:id(1)})]))});
test('suppression garage conserve les véhicules',()=>{const a=[row(1,'garages'),row(2,'vehicules',{done:true,garageId:id(1)})];assert.deepEqual(C.remove(a,id(1)),[row(2,'vehicules',{done:true})]);assert.equal(a[1].garageId,id(1))});
test('recherche accent et état',()=>{const a=[row(1,'missions',{title:'Épreuve',done:true}),row(2,'missions',{notes:'Récompense'}),row(3,'garages',{title:'Épreuve'})];assert.equal(C.select(a,'missions','epreuve','done').length,1);assert.equal(C.select(a,'missions','recompense','pending').length,1);assert.equal(C.select(a,'missions','epreuve','pending').length,0)});
test('aller-retour sauvegarde et caractères texte libre',()=>{const a=[row(1,'reperes',{notes:'<texte>\n\nEn haut'})];assert.deepEqual(C.decode(C.encode(a)),a)});
test('refuse format inconnu, clés supplémentaires, propriétés dangereuses et titres invalides',()=>{assert.throws(()=>C.decode('{"format":"autre","entries":[]}'));assert.throws(()=>C.decode('{"format":"gf-carnet-v1","entries":[],"__proto__":{}}'));assert.throws(()=>C.validate([{...row(1),extra:'x'}]));assert.throws(()=>C.validate([row(1,'__proto__')]));assert.throws(()=>C.validate([row(1,'missions',{title:'   '})]));assert.throws(()=>C.validate([row(1,'missions',{notes:'x'.repeat(1201)})]));assert.throws(()=>C.validate([row(1,'missions',{notes:'\x00'})]))});
test('import ajoute sans écraser et ignore doublon identique',()=>{const a=[row(1)],b=[row(1),row(2)];assert.deepEqual(C.merge(a,C.encode(b)),{entries:b,added:1});assert.equal(C.merge(a,C.encode(a)).added,0)});
test('import conflit ne modifie rien',()=>{const a=[row(1)];assert.throws(()=>C.merge(a,C.encode([row(1,'missions',{title:'Différent'}),row(2)])),/Conflit/);assert.deepEqual(a,[row(1)])});
test('import garage surchargé ne modifie rien',()=>{const g=row(1,'garages',{capacity:1}),a=[g,row(2,'vehicules',{done:true,garageId:g.id})],b=[g,row(3,'vehicules',{done:true,garageId:g.id})];assert.throws(()=>C.merge(a,C.encode(b)),/places/);assert.equal(a.length,2)});
test('stockage local et refus d’écraser une modification concurrente',()=>{const d=db(),a=[row(1)];C.save(d,[],a);assert.deepEqual(C.read(d),a);assert.throws(()=>C.save(d,[],[row(2)]),/ailleurs/);assert.deepEqual(C.read(d),a)});
test('stockage corrompu et erreur écriture ne sont pas effacés',()=>{const d=db();d.setItem(C.KEY,'???');assert.throws(()=>C.save(d,[],[row(1)]));assert.equal(d.getItem(C.KEY),'???');const broken={getItem:()=>null,setItem:()=>{throw Error('quota')}};assert.throws(()=>C.save(broken,[],[row(1)]),/quota/)});
test('limite du nombre d’entrées',()=>assert.throws(()=>C.validate(Array.from({length:2001},(_,i)=>row(i))),/Nombre/));

test('interface simulée : création, progression, sauvegarde et refus de conflit',()=>{
 const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
 const html=fs.readFileSync(path.join(__dirname,'gf-carnet.html'),'utf8');
 class Node {
  constructor(tag='div',text=''){this.tagName=tag;this.textContent=text;this.children=[];this.handlers={};this.style={};this.dataset={};this.attributes={};this.value='';this.checked=false;this.disabled=false;this.hidden=false;this.open=false;this.classList={toggle:()=>{}}}
  append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} get firstChild(){return this.children[0]}
  setAttribute(n,v){this.attributes[n]=v} addEventListener(n,f){this.handlers[n]=f}
  emit(n){if(n==='click'&&this.disabled)return;this.handlers[n]?.({preventDefault(){}})}
  showModal(){this.open=true} close(){this.open=false} focus(){} select(){}
 }
 const nodes=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Node()]));
 const closes=[...html.matchAll(/data-close="([^"]+)"/g)].map(m=>Object.assign(new Node('button'),{dataset:{close:m[1]}}));
 const doc={getElementById:id=>nodes.get(id),createElement:tag=>new Node(tag),querySelectorAll:s=>s==='[data-close]'?closes:[]};
 const storage=db();let sequence=0;
 function Option(t,v){return Object.assign(new Node('option',t),{value:v});}
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'gf-carnet.js'),'utf8'),{document:doc,localStorage:storage,crypto:{getRandomValues:a=>{a.fill(++sequence);return a}},Option,navigator:{clipboard:{writeText:async()=>{}}}});
 const $=id=>nodes.get(id);const find=(node,txt)=>node.children.flatMap(n=>[n,...find(n,txt)]).filter(n=>n.textContent===txt);const category=title=>find($('categories'),title)[0];
 function clickCategory(title){const b=$('categories').children.find(n=>n.children[1].textContent===title);assert.ok(b);b.emit('click')}
 function add(title,{done=false,capacity=5,garageId=''}={}){$('add').emit('click');assert.ok($('editor').open);$('entry-title').value=title;$('entry-done').checked=done;$('entry-done').emit('change');$('capacity').value=String(capacity);$('entry-garage').value=garageId;$('entry-form').emit('submit');assert.ok(!$('editor').open,$('editor-msg').textContent)}
 clickCategory('Garages');add('Garage perso',{done:true,capacity:1});const g=C.read(storage)[0];
 clickCategory('Véhicules');add('Véhicule perso',{done:true,garageId:g.id});assert.equal(C.stats(C.read(storage)).vehicles,1);
 clickCategory('Missions');add('Objectif');find($('items-list'),'Terminée')[0].emit('click');assert.equal($('count-done').textContent,3);
 $('open-backup').emit('click');assert.ok($('backup').open);const backup=$('backup-out').value;assert.equal(C.decode(backup).length,3);$('backup-in').value=backup;$('import-backup').emit('click');assert.match($('backup-msg').textContent,/Aucune nouvelle/);
 const bad=JSON.parse(backup);bad.entries[0].title='Conflit';$('backup-in').value=JSON.stringify(bad);$('import-backup').emit('click');assert.match($('backup-msg').textContent,/Conflit/);assert.equal(C.read(storage)[0].title,'Garage perso');
 clickCategory('Garages');find($('items-list'),'Supprimer')[0].emit('click');assert.ok($('remove-dialog').open);$('remove-confirm').emit('click');assert.equal(C.read(storage).length,2);assert.equal(C.read(storage).find(e=>e.category==='vehicules').garageId,null);
 assert.ok(category('Garages'));
});
