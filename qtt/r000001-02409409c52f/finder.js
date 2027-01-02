(() => {
 'use strict';
 const roman=['','I','II','III','IV','V','VI','VII'], data=window.QTT157;
 const clean=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\u2018\u2019']/g,'').replace(/[^a-z0-9.]+/g,' ').trim();
 const elt=(tag,text,cl)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cl)n.className=cl;return n};
 const chapter=r=>r.kind==='Chapter'?roman[r.volume]+'.'+r.number:r.number;
 const aliases={thm:'theorem',prop:'proposition',cor:'corollary',def:'definition',lem:'lemma',sec:'section',eq:'equation',ch:'chapter',vol:'volume',prob:'problem',subsec:'subsection'};
 const kinds=['Volume','Chapter','Section','Subsection','Theorem','Lemma','Proposition','Corollary','Definition','Example','Remark','Equation','Question','Problem','Guide','Appendix','Argument'];
 const lookup=data?.map(r=>({r,kind:r.kind.toLowerCase(),num:r.number.toLowerCase(),ref:chapter(r).toLowerCase(),title:clean(r.title),text:clean([r.kind,chapter(r),r.core,r.title,r.keywords].join(' '))}));
 for(const box of document.querySelectorAll('.q-find')){
  if(box.dataset.init)continue;
  box.dataset.init='1';
  if(!lookup){box.querySelector('.q-tip').textContent='Index unavailable. Open the reading guide or reload the page.';continue}
  const root=box.dataset.root, form=box.querySelector('form'),[input,type,vol]=form.querySelectorAll('input,select');
  const status=box.querySelector('.q-count'),hits=box.querySelector('.q-hits'),more=box.querySelector('.q-more');
  for(const k of kinds)type.add(new Option(k+' ('+data.filter(r=>r.kind===k).length+')',k));
  const tag=new URLSearchParams(location.search);
  let list=[],shown=0;
  function render(){
   const frag=document.createDocumentFragment();
   for(const row of list.slice(shown,shown+12)){
    const r=row.r, v=roman[r.volume], rowEl=elt('div','','q-row');
    const id=elt('b',r.kind+(r.number?' '+chapter(r):''));
    if(r.core)id.append(elt('small',r.core+' · Principal theorem'));
    else if(r.volume&&r.kind!=='Volume')id.append(elt('small','Volume '+v));
    else if(!r.volume)id.append(elt('small','Collected book'));
    const links=elt('div','','q-links');
    function link(label,name,pg){
     const a=elt('a',label+' · p. '+pg);
     a.href=root+name+'.pdf#page='+pg;
     a.target='_blank';a.rel='noopener';
     links.append(a);
    }
    link('Book','monograph',r.page);
    const file='volume-'+String(r.volume).padStart(2,'0');
    if(r.volumePage)link('Vol. '+v,file,r.volumePage);
    if(r.proof)link('Book proof','monograph',r.proof);
    if(r.volumeProof)link(v+' proof',file,r.volumeProof);
    rowEl.append(id,elt('div',r.title),links);frag.append(rowEl)
   }
   hits.append(frag);shown=hits.children.length;more.hidden=shown>=list.length;
   status.textContent=list.length?(shown<list.length?'Showing '+shown+' of ':'')+list.length+' '+(list.length===1?'entry':'entries'):'No matches. Try a different identifier or clear the filters.';
  }
  function find(){
   let q=clean(input.value.replace(/§/g,' section ').replace(/\s*\.\s*/g,'.')).replace(/^\.+|\.+$/g,'');
   q=q.replace(/^([a-z]+)\.?(?=\s|$)/,(_,k)=>aliases[k]||k);
   const parts=q.split(' '),kind=kinds.find(k=>k.toLowerCase()===parts[0]||k.toLowerCase()+'s'===parts[0]);
   if(kind)parts.shift();
   let num=parts.join(' ').trim(), code=/^(?:c|qtt)\d{1,2}$/.test(num);
   if(code)num=num.replace(/^([a-z]+)(\d)$/,'$10$2');
   const exact=/^(?:[ivx]+(?:\.\d+){0,2}|\d+(?:\.\d+){0,2}|[a-g])$/.test(num);
   hits.replaceChildren();shown=0;more.hidden=true;status.textContent='';
   if(!q&&!type.value&&!vol.value)return;
   list=lookup.filter(({r,text,ref,num:n})=>{
     if(type.value&&type.value!==r.kind||kind&&r.kind!==kind||vol.value&&Number(vol.value)!==(r.volume||0))return false;
     if(!num)return true;
     if(num==='core')return Boolean(r.core);
     if(code)return r.core?.toLowerCase()===num||n===num||text.split(' ').includes(num);
     if(exact)return n===num||ref===num;
     return parts.every(t=>text.includes(t));
   });
   if(num==='core')list.sort((x,y)=>x.r.core.localeCompare(y.r.core));
   else if(num&& !exact)list.sort((x,y)=>Number(y.title.includes(num))-Number(x.title.includes(num)));
   render();
  }
  more.onclick=render;form.onsubmit=e=>{e.preventDefault();find()};
  form.onreset=()=>setTimeout(find,0);input.oninput=find;type.onchange=vol.onchange=find;
  for(const b of box.querySelectorAll('[data-query]'))b.onclick=()=>{input.value=b.dataset.query;type.value=vol.value='';find()};
  box.querySelector('.q-controls').hidden=false;
  if(tag.has('q')){input.value=tag.get('q').slice(0,160);find()}
 }
 for(const demo of document.querySelectorAll('.q-demo')){
  if(demo.querySelector('button'))continue;
  const grid=demo.querySelector('.q-grid'),msg=demo.querySelector('[role=status]');
  let selected=[1,2];const btns=[],cells=[];
  function show(){
   btns.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.includes(i+1))));
   cells.forEach((cell,i)=>{
    const x=i%7+1,y=1+Math.floor(i/7), excluded=selected.includes(y);
    cell.className=[x===y?'mark':'',selected.includes(x)?'selected':'',excluded?'out':y<=3?'win':''].join(' ');
   });
   const keep=[1,2,3].filter(n=>!selected.includes(n)); msg.textContent='Available among rows 1–3 · '+keep.join(', ');
  }
  for(let i=1;i<=7;i++){
   const b=elt('button',String(i));b.type='button';b.setAttribute('aria-label','Column '+i);
   b.onclick=()=>{if(!selected.includes(i)){selected=[selected[1],i];show()}};
   grid.append(b);btns.push(b)
  }
  for(let i=0;i<49;i++){const cell=elt('span');grid.append(cell);cells.push(cell)}
  demo.hidden=false;show();
 }
})();
