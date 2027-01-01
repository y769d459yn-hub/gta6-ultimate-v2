/* GF Facile — carnet personnel indépendant. Aucun catalogue, serveur ou donnée préchargée. */
(() => {
'use strict';
const KEY='gf:carnet-v1', FORMAT='gf-carnet-v1', MAX_ENTRIES=2000, MAX_CHARS=3_000_000;
const categories=Object.freeze({
 missions:{title:'Missions',icon:'✓',description:'Tes objectifs et tâches à terminer.',done:'Terminée',empty:'Ajoute une mission ou un objectif à suivre.'},
 garages:{title:'Garages',icon:'▤',description:'Organise tes places de stationnement.',done:'Prêt',empty:'Ajoute un garage et indique son nombre de places.'},
 vehicules:{title:'Véhicules',icon:'◈',description:'Suis tes véhicules et leurs garages.',done:'Obtenu',empty:'Ajoute un véhicule que tu possèdes ou souhaites obtenir.'},
 equipement:{title:'Équipement',icon:'◇',description:'Ton inventaire et tes objets à obtenir.',done:'Obtenu',empty:'Ajoute un équipement ou un objet à suivre.'},
 collections:{title:'Collections',icon:'▦',description:'Coche les éléments que tu as trouvés.',done:'Trouvé',empty:'Ajoute un objet à collectionner.'},
 reperes:{title:'Repères',icon:'◎',description:'Retrouve les lieux que tu as notés.',done:'Visité',empty:'Note un lieu à retrouver avec tes propres indications.'}
});
const fail=s=>{throw new Error(s)};const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,ks)=>obj(x)&&Object.keys(x).length===ks.length&&ks.every(k=>own(x,k));
const idOK=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
const txt=(x,max)=>typeof x==='string'&&x.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x);
const fields=['id','category','title','notes','done','capacity','garageId'];
const coordinate=n=>Number.isInteger(n)&&n>=0&&n<=100;
const pointOK=p=>exact(p,['x','y'])&&coordinate(p.x)&&coordinate(p.y);
function parsePoint(x,y){
 if(x===''&&y==='')return undefined;
 if(typeof x!=='string'||typeof y!=='string'||!/^\d{1,3}$/.test(x)||!/^\d{1,3}$/.test(y)||!coordinate(Number(x))||!coordinate(Number(y)))fail('Indique deux coordonnées entières entre 0 et 100, ou laisse les deux vides.');
 return {x:Number(x),y:Number(y)};
}
function pointFromClient(x,y,rect){
 if(![x,y,rect?.left,rect?.top,rect?.width,rect?.height].every(Number.isFinite)||rect.width<=0||rect.height<=0)fail('Plan indisponible.');
 const clamp=n=>Math.max(0,Math.min(100,Math.round(n*100)));
 return {x:clamp((x-rect.left)/rect.width),y:clamp((y-rect.top)/rect.height)};
}
function pointGroups(entries){
 const groups=new Map();
 for(const e of entries)if(e.category==='reperes'&&e.point){const key=e.point.x+':'+e.point.y;if(!groups.has(key))groups.set(key,{point:e.point,entries:[]});groups.get(key).entries.push(e);}
 return [...groups.values()];
}
function validate(entries){
 if(!Array.isArray(entries)||entries.length>MAX_ENTRIES)fail('Nombre d’entrées invalide.');
 const ids=new Map();
 for(const e of entries){
  if(!(exact(e,fields)||exact(e,[...fields,'point']))||!idOK(e.id)||ids.has(e.id)||(typeof e.category!=='string'||!own(categories,e.category))||!txt(e.title,100)||!e.title.trim()||!txt(e.notes,1200)||typeof e.done!=='boolean')fail('Entrée invalide ou dupliquée.');
  if(own(e,'point')&&(e.category!=='reperes'||!pointOK(e.point)))fail('Position de repère invalide.');
  if(e.category==='garages'?(!Number.isInteger(e.capacity)||e.capacity<1||e.capacity>1000):e.capacity!==null)fail('Capacité de garage invalide.');
  if(e.category==='vehicules'?(e.garageId!==null&&!idOK(e.garageId)):e.garageId!==null)fail('Affectation de garage invalide.');
  if(e.garageId!==null&&!e.done)fail('Un véhicule doit être obtenu avant d’occuper une place.');
  ids.set(e.id,e);
 }
 const occup=new Map();
 for(const e of entries)if(e.garageId!==null){
  const g=ids.get(e.garageId);if(!g||g.category!=='garages')fail('Garage associé introuvable.');
  const n=(occup.get(g.id)||0)+1;occup.set(g.id,n);if(n>g.capacity)fail('Ce garage n’a pas assez de places.');
 }
 return entries;
}
function encode(entries){validate(entries);const s=JSON.stringify({format:FORMAT,entries});if(s.length>MAX_CHARS)fail('Sauvegarde trop volumineuse.');return s;}
function decode(raw){if(typeof raw!=='string'||raw.length>MAX_CHARS)fail('Sauvegarde trop volumineuse.');let d;try{d=JSON.parse(raw)}catch{fail('Sauvegarde illisible.');}if(!exact(d,['format','entries'])||d.format!==FORMAT)fail('Format de sauvegarde non reconnu.');return validate(d.entries)}
function newId(){const a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(16).padStart(2,'0')).join('')}
function upsert(entries,entry){const existed=entries.find(x=>x.id===entry.id);if(existed&&existed.category!==entry.category)fail('La rubrique d’une entrée existante ne peut pas changer.');return validate(existed?entries.map(e=>e.id===entry.id?entry:e):[...entries,entry]);}
function setDone(entries,id,done){const e=entries.find(x=>x.id===id);if(!e)fail('Entrée introuvable.');return upsert(entries,{...e,done,garageId:!done&&e.category==='vehicules'?null:e.garageId});}
function remove(entries,id){if(!entries.some(e=>e.id===id))fail('Entrée introuvable.');return validate(entries.filter(e=>e.id!==id).map(e=>e.garageId===id?{...e,garageId:null}:e));}
function same(a,b){return fields.every(k=>a[k]===b[k])&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;}
function merge(current,raw){validate(current);const incoming=decode(raw), all=new Map(current.map(e=>[e.id,e])), extra=[];for(const e of incoming){const old=all.get(e.id);if(old&&!same(old,e))fail('Conflit avec une entrée existante. Aucune donnée n’a été modifiée.');if(!old){extra.push(e);all.set(e.id,e)}}return {entries:validate([...current,...extra]),added:extra.length};}
function read(storage){const raw=storage.getItem(KEY);return raw===null?[]:decode(raw);}
function save(storage,current,next){const existing=read(storage);if(encode(existing)!==encode(current))fail('Données modifiées ailleurs. Recharge cet écran avant de réessayer.');storage.setItem(KEY,encode(next));return next;}
const normalize=x=>x.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('fr');
function select(entries,category,q='',state='all'){const s=normalize(q.trim());return entries.filter(e=>e.category===category&&(state==='all'||(state==='done'?e.done:!e.done))&&normalize(e.title+' '+e.notes).includes(s));}
const occupancy=(entries,id)=>entries.filter(e=>e.garageId===id).length;
function stats(entries){return {count:entries.length,done:entries.filter(e=>e.done).length,vehicles:entries.filter(e=>e.category==='vehicules'&&e.done).length,percent:entries.length?Math.round(entries.filter(e=>e.done).length*100/entries.length):0};}
if(typeof module!=='undefined'&&module.exports)module.exports={KEY,categories,validate,encode,decode,upsert,setDone,remove,merge,read,save,select,occupancy,stats,parsePoint,pointFromClient,pointGroups};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
let entries=[],category='missions',editing=null,removing=null,usable=true;
function status(s='',error=false,target='status'){const n=$(target);n.textContent=s;n.classList.toggle('error',error);}
try{entries=read(localStorage)}catch(e){usable=false;status('Données locales indisponibles ou illisibles. Ne les écrase pas ; recharge l’écran ou conserve la sauvegarde originale.',true)}
const button=(text,action,cls='quiet')=>{const b=el('button',text,cls);b.type='button';b.disabled=!usable;b.addEventListener('click',action);return b};
function commit(next){if(!usable)fail('Stockage local indisponible.');entries=save(localStorage,entries,next);render();}
function attempt(action){try{action()}catch(e){status(e.message||'Action impossible.',true)}}
function renderMap(arr){
 $('map-panel').hidden=category!=='reperes';$('map-detail').hidden=true;$('map-detail').replaceChildren();$('map-markers').replaceChildren();
 if(category!=='reperes')return;
 const groups=pointGroups(arr),placed=groups.reduce((n,g)=>n+g.entries.length,0);
 $('map-count').textContent=placed+' sur le plan';
 $('map-unplaced').textContent=arr.length-placed?(arr.length-placed)+' repère(s) sans position, disponibles dans la liste.':'';
 for(const g of groups){
  const done=g.entries.every(e=>e.done),b=button(g.entries.length>1?String(g.entries.length):done?'✓':'•',()=>showPoint(g),'map-marker'+(done?' visited':''));
  b.style.left=g.point.x+'%';b.style.top=g.point.y+'%';b.setAttribute('aria-label',g.entries.length===1?g.entries[0].title+' — '+(done?'Visité':'À visiter')+' ('+g.point.x+', '+g.point.y+')':g.entries.length+' repères ('+g.point.x+', '+g.point.y+')');
  $('map-markers').append(b);
 }
}
function showPoint(g){
 const d=$('map-detail');d.replaceChildren(el('strong','Position X '+g.point.x+' · Y '+g.point.y));d.hidden=false;
 for(const e of g.entries){const line=el('div',undefined,'map-detail-row');const info=el('div');info.append(el('strong',e.title),el('p',e.done?'Visité':'À visiter','small muted'));if(e.notes)info.append(el('p',e.notes,'entry-notes'));line.append(info,button('Modifier',()=>openEditor(e)));d.append(line);}
}
function render(){
 const s=stats(entries);$('count-total').textContent=s.count;$('count-done').textContent=s.done;$('count-garage').textContent=s.vehicles;$('meter-fill').style.width=s.percent+'%';$('meter').setAttribute('aria-valuenow',String(s.percent));$('progress-label').textContent=s.count?`${s.percent} % des entrées terminées`:'Aucune entrée pour le moment.';
 $('categories').replaceChildren();for(const [id,c] of Object.entries(categories)){const b=button('',()=>{category=id;$('search').value='';$('filter').value='all';render();});b.disabled=false;b.append(el('span',c.icon),el('span',c.title));b.firstChild.setAttribute('aria-hidden','true');b.setAttribute('aria-pressed',String(id===category));$('categories').append(b)}
 const c=categories[category];$('section-title').textContent=c.title;$('section-description').textContent=c.description;
 const list=$('items-list');list.replaceChildren();const arr=select(entries,category,$('search').value,$('filter').value);renderMap(arr);
 if(!arr.length){const empty=el('div',undefined,'empty');const has=entries.some(e=>e.category===category);empty.append(el('strong',has?'Aucun résultat':'Ton espace est prêt'),el('p',has?'Modifie les filtres pour retrouver tes entrées.':c.empty));if(!has)empty.append(button('Créer ma première entrée',()=>openEditor(),'primary'));list.append(empty);return}
 for(const e of arr){const item=el('article',undefined,'entry'),top=el('div',undefined,'entry-top');top.append(el('span',e.done?'●':'○',e.done?'done-mark':'muted'),el('span',e.title,'entry-title'));item.append(top);
  if(e.category==='garages')item.append(el('p',`${occupancy(entries,e.id)} / ${e.capacity} places occupées`,'entry-meta'));
  if(e.category==='vehicules')item.append(el('p',e.garageId?'Garage : '+entries.find(g=>g.id===e.garageId).title:'Sans garage','entry-meta'));
  if(e.point)item.append(el('p','Position : X '+e.point.x+' · Y '+e.point.y,'entry-meta'));
  if(e.notes)item.append(el('p',e.notes,'entry-notes'));
  const actions=el('div',undefined,'entry-actions');actions.append(button(e.done?'À reprendre':c.done,()=>attempt(()=>{commit(setDone(entries,e.id,!e.done));status('Progression enregistrée.')}),e.done?'quiet':'primary'),button('Modifier',()=>openEditor(e)),button('Supprimer',()=>{removing=e.id;$('remove-label').textContent=e.title;$('remove-detail').textContent=e.category==='garages'?'Les véhicules resteront dans ton carnet mais ne seront plus associés à ce garage.':'Cette entrée sera retirée de ton carnet.';$('remove-dialog').showModal();}));item.append(actions);list.append(item);}
}
function openEditor(e=null,point=null){editing=e?.id??null;const c=categories[category];$('editor-title').textContent=e?'Modifier — '+c.title:'Ajouter — '+c.title;$('entry-title').value=e?.title??'';$('entry-notes').value=e?.notes??'';$('entry-done').checked=e?.done??false;$('done-label').textContent=c.done;$('capacity-wrap').hidden=category!=='garages';$('capacity').value=e?.capacity??5;const sel=$('entry-garage');sel.replaceChildren(new Option('Aucun garage',''));if(category==='vehicules')for(const g of entries.filter(x=>x.category==='garages')){const count=occupancy(entries,g.id),opt=new Option(`${g.title} (${count}/${g.capacity})`,g.id);opt.disabled=count>=g.capacity&&g.id!==e?.garageId;sel.append(opt)}sel.value=e?.garageId??'';$('garage-wrap').hidden=category!=='vehicules';$('point-wrap').hidden=category!=='reperes';const p=e?.point??point;$('entry-x').value=p?String(p.x):'';$('entry-y').value=p?String(p.y):'';sel.disabled=!$('entry-done').checked;status('',false,'editor-msg');$('editor').showModal();$('entry-title').focus();}
$('entry-done').addEventListener('change',()=>{$('entry-garage').disabled=!$('entry-done').checked;if(!$('entry-done').checked)$('entry-garage').value='';});
$('entry-form').addEventListener('submit',ev=>{ev.preventDefault();try{const e={id:editing??newId(),category,title:$('entry-title').value.trim(),notes:$('entry-notes').value.trim(),done:$('entry-done').checked,capacity:category==='garages'?Number($('capacity').value):null,garageId:category==='vehicules'&&$('entry-done').checked?$('entry-garage').value||null:null};if(category==='reperes'){const p=parsePoint($('entry-x').value,$('entry-y').value);if(p)e.point=p;}commit(upsert(entries,e));$('editor').close();status('Entrée enregistrée.')}catch(err){status(err.message,true,'editor-msg')}});
$('clear-point').addEventListener('click',()=>{$('entry-x').value='';$('entry-y').value='';});
$('map-board').addEventListener('click',ev=>{if(usable&&category==='reperes'&&ev.target===$('map-board'))attempt(()=>openEditor(null,pointFromClient(ev.clientX,ev.clientY,$('map-board').getBoundingClientRect())))});
$('add').disabled=!usable;$('open-backup').disabled=!usable;$('add').addEventListener('click',()=>openEditor());$('search').addEventListener('input',render);$('filter').addEventListener('change',render);
$('remove-confirm').addEventListener('click',()=>attempt(()=>{if(removing){commit(remove(entries,removing));removing=null;$('remove-dialog').close();status('Entrée supprimée.')}}));
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>$(b.dataset.close).close());
$('open-backup').addEventListener('click',()=>attempt(()=>{$('backup-out').value=encode(entries);$('backup-in').value='';status('',false,'backup-msg');$('backup').showModal()}));
$('copy-backup').addEventListener('click',async()=>{const f=$('backup-out');f.focus();f.select();try{await navigator.clipboard.writeText(f.value);status('Sauvegarde copiée.',false,'backup-msg')}catch{status('Texte sélectionné. Utilise Copier sur ton appareil.',false,'backup-msg')}});
$('import-backup').addEventListener('click',()=>{try{const r=merge(entries,$('backup-in').value);if(r.added)commit(r.entries);$('backup-out').value=encode(entries);$('backup-in').value='';status(r.added?`${r.added} entrée(s) ajoutée(s).`:'Aucune nouvelle entrée.',false,'backup-msg')}catch(e){status(e.message,true,'backup-msg')}});
render();
})();
