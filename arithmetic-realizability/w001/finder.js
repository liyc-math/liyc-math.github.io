(() => {
 'use strict';
 const data=window.asrIndexW001;
 if(!data)return;
 const romans='I II III IV V VI VII'.split(' ');
 const fold=x=>x.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 const keys=data.map(([kind,n,title,p,v,local,status,extra])=>fold([kind,n,title,status||'',v?'volume '+romans[v-1]+' volume '+v:'collected only',extra?.paper||''].join(' ')));
 const make=(tag,s,cls='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=s;return node};
 const link=(str,url)=>{const a=make('a',str);a.href=url;return a};
 for(const box of document.querySelectorAll('[data-asr]')){
  const q=box.querySelector('input'), [kind,volume]=box.querySelectorAll('select');
  const status=box.querySelector('[role=status]'), hits=box.querySelector('.asr-hits'), more=box.querySelector('.asr-more');
  const form=box.querySelector('form'),root=box.dataset.asr;
  const href=(file,p)=>root+file+'.pdf#page='+p;
  let matches=[],limit=0;
  function render(){
   const end=Math.min(limit+35,matches.length),frag=document.createDocumentFragment();
   for(;limit<end;limit++){
    const [type,num,title,p,v,page,state,extra]=data[matches[limit]];
    const row=make('div','','asr-hit'),label=make('div','','asr-ref');
    label.append(make('b',type==='Study'?num:type+' '+num));
    if(state)label.append(make('small',state+' in this edition'));
    const detail=make('div',title,'asr-title'),actions=make('div','','asr-links');
    actions.append(link('Book p. '+p,href('monograph',p)));
    if(v)actions.append(link('Vol. '+romans[v-1]+' p. '+page,href('volume-'+String(v).padStart(2,'0'),page)));
    if(extra?.register)actions.append(link('Register p. '+extra.register,href('monograph',extra.register)));
    if(extra?.paper)actions.append(link('Paper record',extra.paper));
    row.append(label,detail,actions);frag.append(row);
   }
   hits.append(frag);more.hidden=limit>=matches.length;
  }
  function run(save=true){
   let term=fold(q.value).replace(/。/g,'.').replace(/^第\s*([\d.]+)\s*节$/,'§$1').replace(/^定理\s*/,'theorem ').replace(/^问题\s*/,'problem ').replace(/^(?:thm\.?)\s*/,'theorem ').replace(/^(?:sec\b\.?)\s*/,'section ');
   let specific='';
   const lead=term.match(/^(chapter|section|subsection|theorem|corollary|lemma|proposition|example|definition|problem|remark|study|§)\s*([ivx\d.]+)$/);
   if(lead){term=lead[2];specific=lead[1]==='§'?(term.includes('.')?'subsection':'section'):lead[1]}
   term=term.replace(/^asr\s*0?(\d{1,2})$/,(_,i)=>'asr'+i.padStart(2,'0'));
   const exact=/^(?:[ivx]+\.\d+|\d+(?:\.\d+)?|asr\d+)$/.test(term);
   const terms=term.split(' ');
   const active=!!(term||kind.value||volume.value);
   matches=[];limit=0;hits.replaceChildren();more.hidden=true;
   if(active)data.forEach(([type,n,_,__,v],i)=>{
    if(kind.value&&kind.value!==type||specific&&type.toLowerCase()!==specific||volume.value&&String(v)!==volume.value)return;
    if(exact?n.toLowerCase()===term:terms.every(t=>keys[i].includes(t)))matches.push(i)
   });
   status.textContent=!active?'':matches.length?(matches.length.toLocaleString('en')+(matches.length===1?' match':' matches')):'No matches. Try a different number, title or filter.';
   if(matches.length)render();
   if(save&&box.id==='finder'&&location.protocol!=='file:'){
    const u=new URL(location.href);
    for(const [k,s] of [['q',q.value.trim()],['type',kind.value],['vol',volume.value]])if(s)u.searchParams.set(k,s);else u.searchParams.delete(k);
    u.hash='finder';try{history.replaceState(null,'',u)}catch{}
   }
  }
  function apply(){
   const params=new URLSearchParams(location.search);q.value=params.get('q')||'';
   for(const [el,k] of [[kind,'type'],[volume,'vol']]){
    const value=params.get(k)||'';el.value=[...el.options].some(o=>o.value===value)?value:''
   }
   run(false)
  }
  q.oninput=()=>run();kind.onchange=volume.onchange=()=>run();
  form.onsubmit=e=>{e.preventDefault();run()};
  form.onreset=e=>{e.preventDefault();kind.value=volume.value=q.value='';run();q.focus({preventScroll:true})};
  more.onclick=render;
  for(const b of box.querySelectorAll('[data-query]'))b.onclick=()=>{q.value=b.dataset.query;kind.value=b.dataset.filter||'';volume.value='';run();q.focus({preventScroll:true})};
  box.querySelector('.asr-controls').hidden=false;
  apply();
  window.addEventListener('popstate',apply)
 }
})();
