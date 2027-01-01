/* GF Facile — index de repères du brouillon local, sans fond de carte ni réseau. */
(() => {
  'use strict';
  const KEY = 'lg:carte-trouves', PAGE = 40;
  const idOk = x => typeof x === 'string' && /^[\p{L}\p{N}_.:-]{1,250}$/u.test(x) && !x.startsWith('possede:');
  const norm = x => String(x || '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
  const str = x => typeof x === 'string' ? x : '';
  const array = x => Array.isArray(x) ? x : [];
  function index(d) {
    if (!Array.isArray(d?.features) || !Array.isArray(d?.categories)) throw Error('Index illisible.');
    const cats = new Map(d.categories.map(x=>[x.id,str(x.nom)]));
    const zones = new Map(array(d.regions).map(x=>[x.id,str(x.nom)]));
    const seen = new Set(), rows=[];
    for (const f of d.features) {
      const p=f?.properties;
      if (!p || !idOk(p.id) || !cats.has(p.cat) || !str(p.nom) || seen.has(p.id)) throw Error('Repère invalide ou dupliqué.');
      seen.add(p.id);
      if (p.label || p.dbl) continue; // libellés de régions et doublons exclus
      const area=str(p.zone)||zones.get(p.region)||'';
      const cat=cats.get(p.cat);
      const tags=[p.cat,...array(p.tg).filter(x=>cats.has(x))];
      const sub=array(p.sc).filter(x=>typeof x==='string').map(x=>x.includes(':')?x:p.cat+':'+x);
      rows.push({id:p.id,name:p.nom,cat:p.cat,tags,sub,area,hidden:!!p.hv||p.fi==='nonverif',
        spoiler:tags.includes('missions')||tags.includes('secrets')||!!p.missions,garage:!!p.gar,
        search:norm([p.nom,cat,p.service,p.vn,p.vo,area].filter(Boolean).join(' '))});
    }
    return {cats,rows};
  }
  function parseParams(search) {
    const p=new URLSearchParams(search);
    const unsupported=[...new Set([...p.keys()].filter(k=>!['focus','cat','sc','f','gerer'].includes(k)))];
    const flags=array((p.get('f')||'').split(',')).filter(Boolean);
    if(flags.some(f=>!['cacheT','gmanq'].includes(f))) unsupported.push('f');
    return {focus:p.get('focus')||'',cat:p.get('cat')||'',sub:(p.get('sc')||'').split(',').filter(Boolean),
      state:flags.includes('cacheT')||flags.includes('gmanq')?'missing':'all',garageOnly:flags.includes('gmanq'),unsupported};
  }
  function read(storage) {
    const raw=storage.getItem(KEY);
    if(raw===null) return [];
    let a; try {a=JSON.parse(raw);} catch {throw Error('Progression illisible : aucune modification.');}
    if(!Array.isArray(a)||a.some(x=>typeof x!=='string')) throw Error('Progression illisible : aucune modification.');
    return a;
  }
  function setFound(storage,row,on) {
    if(!idOk(row?.id)||typeof on!=='boolean') throw Error('Repère invalide.');
    const before=read(storage);
    if(before.includes(row.id)===on) return;
    const after=on?[...before,row.id]:before.filter(x=>x!==row.id);
    storage.setItem(KEY,JSON.stringify(after)); // ne jamais écraser une liste illisible
  }
  function select(rows,opts,saved) {
    if(opts.unsupported?.length) return [];
    const a=new Set(saved), cat=opts.cat&&opts.cat!=='tout'?opts.cat.split(','):[];
    const words=norm(opts.q).split(/\s+/).filter(Boolean);
    return rows.filter(r=>{
      if(opts.spoiler&&r.spoiler) return false;
      if(opts.focus&&r.id!==opts.focus) return false;
      if(r.hidden&&!opts.showHidden&&r.id!==opts.focus) return false;
      if(cat.length&&!cat.some(x=>r.tags.includes(x))) return false;
      if(opts.sub?.length&&!opts.sub.some(x=>r.sub.includes(x))) return false;
      if(opts.garageOnly&&(!r.garage||a.has('possede:'+r.id))) return false;
      if(!opts.garageOnly&&opts.state==='missing'&&a.has(r.id)) return false;
      if(opts.state==='found'&&!a.has(r.id)) return false;
      return words.every(w=>r.search.includes(w));
    });
  }
  async function mount(doc,storage,search,fetcher) {
    const el=id=>doc.getElementById(id);
    const status=el('status'), list=el('results'), cat=el('category'), q=el('query'), state=el('progress');
    const spoiler=el('spoiler'), hidden=el('hidden'), next=el('more'), reset=el('reset'), heading=el('summary');
    const controls=[cat,q,state,spoiler,hidden,reset,next];
    controls.forEach(x=>x.disabled=true);
    let data;
    try {
      const res=await fetcher('../data/carte.json'); if(!res.ok) throw Error('Index indisponible.');
      data=index(await res.json());
    } catch { status.textContent='Impossible de charger l’index local. Reviens aux guides.'; return; }
    let opts=parseParams(search), limit=PAGE;
    for(const [id,name] of data.cats){const o=doc.createElement('option');o.value=id;o.textContent=name;cat.appendChild(o);}
    if(data.cats.has(opts.cat)) cat.value=opts.cat;
    else if(opts.cat&&opts.cat!=='tout') opts.unsupported.push('cat');
    state.value=opts.state;spoiler.checked=true;
    const render=()=>{
      list.replaceChildren();let saved;
      try{saved=read(storage);}catch(e){status.textContent=e.message;heading.textContent='';next.hidden=true;return;}
      const rows=select(data.rows,{...opts,q:q.value,spoiler:spoiler.checked,showHidden:hidden.checked},saved);
      const a=new Set(saved); heading.textContent=rows.length.toLocaleString('fr-FR')+' résultat(s) · '+rows.filter(r=>a.has(r.id)).length.toLocaleString('fr-FR')+' marqué(s)'+(opts.garageOnly?' · Garages non possédés (marquer comme trouvé ne change pas la possession)':'');
      status.textContent=opts.unsupported.length?'Ce raccourci de carte ne fonctionne pas dans la liste. Efface les filtres pour rechercher.':!rows.length?'Aucun résultat avec ces filtres.':opts.focus?'Repère ciblé par le lien.':'';
      for(const row of rows.slice(0,limit)){
        const item=doc.createElement('li'), info=doc.createElement('div'), title=doc.createElement('strong'), sub=doc.createElement('small'), btn=doc.createElement('button');
        title.textContent=row.name; sub.textContent=[data.cats.get(row.cat),row.area,'Donnée à vérifier'].filter(Boolean).join(' · ');
        info.append(title,sub); btn.type='button';btn.className='found';btn.textContent=a.has(row.id)?'Trouvé':'Marquer trouvé';btn.setAttribute('aria-pressed',String(a.has(row.id)));btn.setAttribute('aria-label',(a.has(row.id)?'Retirer : ':'Marquer : ')+row.name);
        btn.addEventListener('click',()=>{try{setFound(storage,row,!read(storage).includes(row.id));render();status.textContent='Progression locale enregistrée.';}catch(e){status.textContent='Enregistrement impossible : '+e.message;}});
        item.append(info,btn);list.appendChild(item);
      }
      next.hidden=rows.length<=limit;
    };
    next.addEventListener('click',()=>{limit+=PAGE;render();});
    function change(){limit=PAGE;render();}
    q.addEventListener('input',change);
    cat.addEventListener('change',()=>{opts.cat=cat.value;opts.sub=[];opts.focus='';opts.garageOnly=false;change();});
    state.addEventListener('change',()=>{opts.state=state.value;opts.garageOnly=false;change();});
    spoiler.addEventListener('change',change);hidden.addEventListener('change',change);
    reset.addEventListener('click',()=>{opts=parseParams('');q.value='';cat.value='';state.value='all';hidden.checked=false;change();});
    controls.forEach(x=>x.disabled=false);render();
  }
  const api={index,parseParams,read,setFound,select,mount};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(typeof document!=='undefined') mount(document,localStorage,location.search,fetch);
})();
