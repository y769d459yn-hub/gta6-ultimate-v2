const test=require('node:test'), assert=require('node:assert/strict');
const {index,parseParams,read,setFound,select,mount}=require('./gf-reperes.js');
const feature=(id,cat='collection',fields={})=>({geometry:{coordinates:[10,20]},properties:{id,nom:'Repère '+id,cat,...fields}});
const source={categories:[{id:'collection',nom:'Collections'},{id:'missions',nom:'Missions'},{id:'proprietes',nom:'Propriétés'}],regions:[{id:'r',nom:'Région'}],features:[
 feature('a','collection',{nom:'Émeraude',region:'r',sc:['cartes']}),feature('b','collection',{hv:1}),feature('c','missions'),feature('d','collection',{dbl:1}),feature('e','collection',{label:true}),feature('g','proprietes',{gar:{},sc:['garages']}),feature('h','collection',{fi:'nonverif'})]};
const rows=index(source).rows, opts={...parseParams(''),spoiler:true};
const ids=(o={},s=[])=>select(rows,{...opts,...o},s).map(r=>r.id);
const memory=initial=>{let v=initial;return {getItem:()=>v,setItem:(_,s)=>{v=s;}};};
test('index exclut doublons et libellés, ne copie ni géométrie ni description',()=>{assert.equal(rows.length,5);assert(!('geometry' in rows[0]));assert(!('coordinates' in rows[0]));assert(!('desc' in rows[0]));});
test('index refuse identifiants en double ou de possession',()=>{assert.throws(()=>index({...source,features:[feature('a'),feature('a')]}));assert.throws(()=>index({...source,features:[feature('possede:garage')]}));});
test('recherche accentuée ou non, catégorie et zone',()=>{assert.deepEqual(ids({q:'emeraude region'}),['a']);assert.deepEqual(ids({cat:'proprietes',sub:['proprietes:garages']}),['g']);});
test('anti-spoiler et masqués',()=>{assert.deepEqual(ids(),['a','g']);assert.deepEqual(ids({showHidden:true}),['a','b','g','h']);assert.deepEqual(ids({spoiler:false}),['a','c','g']);});
test('lien focus explicite, sans contourner anti-spoiler ni doublons',()=>{assert.deepEqual(ids(parseParams('?focus=b')),['b']);assert.deepEqual(ids(parseParams('?focus=c')),[]);assert.deepEqual(ids(parseParams('?focus=d')),[]);});
test('filtres trouvés/manquants et garages possédés distincts',()=>{assert.deepEqual(ids({state:'missing'},['a']),['g']);assert.deepEqual(ids({state:'found'},['a']),['a']);assert.deepEqual(ids(parseParams('?cat=proprietes&sc=proprietes:garages&f=gmanq'),['possede:g']),[]);});
test('raccourci non pris en charge ne donne pas une liste trompeuse',()=>{assert.deepEqual(ids(parseParams('?perso=nouveau')),[]);assert.deepEqual(ids(parseParams('?f=rares')),[]);});
test('progression conserve garages, armes et clés historiques',()=>{const s=memory(JSON.stringify(['possede:g','possede:arme:x','old']));setFound(s,rows[0],true);assert.deepEqual(read(s),['possede:g','possede:arme:x','old','a']);setFound(s,rows[0],false);assert.deepEqual(read(s),['possede:g','possede:arme:x','old']);});
test('mémoire illisible ou invalide refusée sans écriture',()=>{for(const bad of ['{','[3]','{}']){const s=memory(bad);assert.throws(()=>setFound(s,rows[0],true));assert.equal(s.getItem(),bad);}});
test('erreur stockage non masquée',()=>{const s={getItem:()=>null,setItem:()=>{throw Error('quota')}};assert.throws(()=>setFound(s,rows[0],true),/quota/);});
test('UI simulée: chargement local, filtre, marquage et message',async()=>{
 class Node{constructor(){this.value='';this.children=[];this.handlers={};this.textContent='';}append(...x){this.children.push(...x)}appendChild(x){this.append(x)}replaceChildren(){this.children=[]}setAttribute(){}addEventListener(e,f){this.handlers[e]=f;}}
 const els=Object.fromEntries(['status','results','category','query','progress','spoiler','hidden','more','reset','summary'].map(x=>[x,new Node()]));
 const d={getElementById:x=>els[x],createElement:()=>new Node()}, s=memory(null);let n=0;
 await mount(d,s,'',async url=>{assert.equal(url,'../data/carte.json');n++;return {ok:true,json:async()=>source};});
 assert.equal(n,1);assert.equal(els.results.children.length,2);
 els.results.children[0].children[1].handlers.click();assert.deepEqual(read(s),['a']);assert.match(els.status.textContent,/enregistrée/);
 els.query.value='emeraude';els.query.handlers.input();assert.equal(els.results.children.length,1);
});
