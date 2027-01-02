(() => {
'use strict';
const roman=['','I','II','III','IV','V','VI','VII','VIII','IX'], data=window.SCMM152;
function norm(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9.]+/g,' ').trim()}
function el(tag,text,cl){let n=document.createElement(tag);if(text)n.textContent=text;if(cl)n.className=cl;return n}
const alias={thm:'theorem',prop:'proposition',cor:'corollary',def:'definition',lem:'lemma',sec:'section',eq:'equation',ch:'chapter',vol:'volume',prob:'problem',qn:'question',ref:'reference',refs:'reference',bib:'reference',app:'appendix',appendices:'appendix',subsec:'subsection'};
const entries=data?.map(r=>({r,num:norm(r.number),title:norm(r.title),text:norm([r.kind,r.number,r.title,r.keywords,r.status,r.chapter,r.paperDOI].join(' '))}));
for(const box of document.querySelectorAll('.scmm-find')){
 if(box.dataset.ready)continue;
 box.dataset.ready='1';
 if(!entries){box.querySelector('.scmm-tip').textContent='Search is unavailable. Use the reading guide below or reload this page.';continue}
 const root=box.dataset.root, form=box.querySelector('form'), [input,type,vol]=form.querySelectorAll('input,select');
 const status=box.querySelector('.scmm-count'), hits=box.querySelector('.scmm-hits'),more=box.querySelector('.scmm-more');
 const kinds=[...new Set(data.map(r=>r.kind))].sort();
 for(const k of kinds)type.add(new Option(k+' ('+data.filter(x=>x.kind===k).length+')',k));
 let visible=[],shown=0;
 const stack=[],back=el('button','← Back to previous search','scmm-back');
 back.hidden=true;back.type='button';status.before(back);
 back.onclick=()=>{
  if(!stack.length)return;
  const [q,k,n,limit,top]=stack.pop();input.value=q;type.value=k;vol.value=n;find();
  while(shown<limit&&shown<visible.length)render();
  window.scrollTo(0,top)
 };
 function render(){
  const frag=document.createDocumentFragment();
  for(const {r} of visible.slice(shown,shown+10)){
   const v=roman[r.volume],node=el('div','','scmm-row'),label=el('b',(r.kind==='Question'?'Question on §'+r.number:r.kind+(r.number?' '+r.number:'')));
   const details=[r.volume?'Vol. '+v:'Collected book',r.kind==='Section'&&r.legacy?'v1.133 §'+r.legacy:r.kind==='Question'?'Subject guide':r.core?'Selected result':''].filter(Boolean);
   label.append(el('small',details.join(' · ')));
   const links=el('div','','scmm-links');
   function link(t,name,pg){
    if(!pg)return;
    const a=el('a',t+' · p. '+pg);
    a.href=root+name+'.pdf#page='+pg;a.rel='noopener';a.target='_blank';links.append(a)
   }
   const f='volume-'+String(r.volume).padStart(2,'0');
   link('Book','monograph',r.page);link('Vol. '+v,f,r.volumePage);
   link('Proof','monograph',r.proof);link(v+' proof',f,r.volumeProof);
   link('Conclusion','monograph',r.completion);link(v+' end',f,r.volumeEnd);
   link('Subject guide','monograph',r.registerPage);link('Guide','guide',r.guidePage);link(v+' guide',f,r.registerVolumePage);
   link('Overview','overview',r.overviewPage);link('Earlier numbering','monograph',r.legacyPage);
   const summary=el('div',r.title);
   if(r.editorial)summary.append(el('small','Descriptive index title','scmm-long'));
   node.append(label,summary,links);
   const anchor=(name,href)=>{const a=el('a',name);a.href=href;a.target='_blank';a.rel='noopener';return a};
   if(r.paperURL)links.append(anchor('Paper record',r.paperURL));
   if(r.papers)for(const j of r.papers){const t=data[j];links.append(anchor(t.number+' · paper',t.paperURL))}
   const groups=[['places','In the book'],['cites','References'],['mentioned','Cited by']].filter(([key])=>r[key]?.length);
   if(groups.length){
    const panel=el('div','','scmm-cross');
    for(const [key,cap]of groups){
     const det=el('details'),list=el('ol');
     det.append(el('summary',cap+' ('+r[key].length+')'),list);
     if(key==='places')det.open=true;
     for(const j of r[key]){
      const t=data[j],title=t.kind+' '+t.number,li=el('li'),open=el('button',title,'scmm-target'),pages=el('div');
      open.type='button';open.title='Find '+title;open.onclick=()=>{
       stack.push([input.value,type.value,vol.value,shown,window.scrollY]);
       input.value=title;vol.value=type.value='';find();box.scrollIntoView({block:'start'});
      };
      const volfile='volume-'+String(t.volume).padStart(2,'0')+'.pdf#page=';
      pages.append(anchor('Book · p. '+t.page,root+'monograph.pdf#page='+t.page));
      if(t.volume&&t.volumePage)pages.append(anchor(roman[t.volume]+' · p. '+t.volumePage,root+volfile+t.volumePage));
      li.append(open,el('span',t.title),pages);list.append(li)
     }
     panel.append(det)
    }
    node.append(panel)
   }
   frag.append(node);
  }
  hits.append(frag);shown=hits.children.length;more.hidden=shown>=visible.length;
  status.textContent=visible.length?(shown<visible.length?'Showing '+shown+' of ':'')+visible.length+' '+(visible.length===1?'entry':'entries'):'No matches. Check the number or clear the filters.';
 }
 const copy=box.querySelector('.scmm-copy');
 copy.onclick=async()=>{
  const url=new URL('https://liyc-math.github.io/scmm.html?edition=r000001-587b33a0eca2#finder');
  for(const [key,val] of [['q',input.value],['type',type.value],['volume',vol.value]])if(val)url.searchParams.set(key,val);
  try{await navigator.clipboard.writeText(url.href);copy.textContent='Link copied'}catch(_){window.prompt('Copy this search link',url.href)}
 };
 function find(){
  back.hidden=!stack.length;
  let raw=input.value.trim();
  const result=raw.match(/^(?:old|legacy|v?1\.133|旧版?)\s*(theorem|corollary|lemma|proposition|definition|remark|problem|thm\.?|lem\.?|prop\.?|def\.?|cor\.?)?\s*(\d+)\.(\d+)$/i);
  if(result){
   const sec=data.find(t=>t.kind==='Section'&&t.legacy===result[2]);
   raw=(result[1]||'')+' '+(sec?.number||'no match')+'.'+result[3]
  }
  const old=raw.match(/^(?:old|legacy|v?1\.133|旧版?)\s*(?:§|section|sec\.?|节)?\s*(\d+)$/i);
  if(old)raw='section '+old[1];
  raw=raw.replace(/^\[(\d+)\]$/,'Reference $1').replace(/^\((\d+)\)$/,'Equation $1').replace(/^§\s*([a-z])$/i,'appendix $1').replace(/§\s*(\d+\.\d+\.\d+)/g,' subsubsection $1').replace(/§\s*([a-zA-Z0-9]+\.\d+)/g,' subsection $1').replace(/§/g,' section ');
  raw=raw.replace(/^(定理|推论|引理|命题|定义|小节|节|例|问题|公式|章|论文|附录)\s*/,(_,k)=>({'定理':'Theorem','推论':'Corollary','引理':'Lemma','命题':'Proposition','定义':'Definition','小节':'Subsection','节':'Section','例':'Example','问题':'Problem','公式':'Equation','章':'Chapter','论文':'Paper','附录':'Appendix'}[k]+' '));
  let q=norm(raw.replace(/\s*\.\s*/g,'.')).replace(/^\.+|\.+$/g,'');
  q=q.replace(/^([a-z]+)\.?(?=\s|$)/,(_,k)=>alias[k]||k);
  q=q.replace(/^chapter 0+(\d+)$/,'chapter $1').replace(/^open (?:problems?|questions?)$/,'section 397');
  const selected=/^(?:core|selected|selected results)$/.test(q);
  const parts=q.split(' '),kind=kinds.find(k=>[k.toLowerCase(),k.toLowerCase()+'s'].includes(parts[0]));
  if(kind)parts.shift();
  if((kind==='Volume'||kind==='Example')&&parts.length===1&&/^[1-9]$/.test(parts[0]))parts[0]=roman[+parts[0]].toLowerCase();
  const ref=parts.join(' ').trim().replace(/^scmm\s*(\d{1,2})$/,(_,i)=>'scmm'+i.padStart(2,'0'));
  const id=/^(?:[ivx]+|[a-z]|\d+[ab]?)(?:\.\d+){0,2}$/.test(ref),code=/^scmm\d\d$/.test(ref);
  hits.replaceChildren();shown=0;more.hidden=true;copy.hidden=true;copy.textContent='Copy search link';status.textContent='';
  if(!q&&!type.value&&!vol.value)return;
  visible=entries.filter(({r,num,text})=>{
   if(type.value&&type.value!==r.kind||vol.value&&Number(vol.value)!==(r.volume||0))return false;
   if(selected)return !!r.core;
   if(result&&!['Theorem','Lemma','Proposition','Corollary','Definition','Problem','Remark'].includes(r.kind))return false;
   if(old)return r.kind==='Section'&&String(r.legacy)===old[1];
   if(kind&&r.kind!==kind&&!(kind==='Question'&&ref.includes('.')&&r.kind==='Problem'))return false;
   if(!ref)return true;
   if(code||id)return num===ref;
   return parts.every(t=>text.includes(t))
  });
  if(selected)visible.sort((a,b)=>a.r.order-b.r.order);
  else if(ref)visible.sort((a,b)=>Number(b.num===ref)-Number(a.num===ref)||Number(b.title.includes(ref))-Number(a.title.includes(ref)));
  copy.hidden=!visible.length;render()
 }
 more.onclick=render;form.onsubmit=e=>{e.preventDefault();find()};form.onreset=()=>{stack.length=0;setTimeout(find,0)};
 input.oninput=type.onchange=vol.onchange=()=>{stack.length=0;find()};
 for(const b of box.querySelectorAll('[data-query]'))b.onclick=()=>{stack.length=0;input.value=b.dataset.query;type.value=vol.value='';find()};
 box.querySelector('.scmm-controls').hidden=false;
 const tag=new URLSearchParams(location.search);
 if(tag.has('q'))input.value=tag.get('q').slice(0,160);
 if(tag.has('type')&&kinds.includes(tag.get('type')))type.value=tag.get('type');
 if(tag.has('volume')&&/^[0-9]$/.test(tag.get('volume')))vol.value=tag.get('volume');
 find();
}
})();
;(() => {
 'use strict';
 const selector='[data-cx-example]';
 function select(panel,mask){
  const chars=[2,3,5].filter((p,i)=>mask&(1<<i)), n=chars.length;
  const label=n?'{'+chars.join(', ')+'}':'∅';
  panel.querySelector('.cx-choice').textContent=label;
  for(const b of panel.querySelectorAll('button[data-cx-mask]')){
   b.disabled=false;
   b.setAttribute('aria-pressed',String(Number(b.dataset.cxMask)===mask));
  }
  for(const edge of panel.querySelectorAll('[data-cx-edge]')){
   const target=Number(edge.dataset.cxEdge);
   edge.classList.toggle('cx-connected',(target&mask)===target);
  }
  const short=[false,n===3,n>=2,n>=2];
  panel.querySelectorAll('.cx-cost').forEach((cell,i)=>{
   cell.classList.toggle('cx-short',short[i]);
   cell.textContent=n?(short[i]?'Polynomial':'Exponential'):'No proof';
  });
  let text;
  if(!n)text='With no field available, there is no method to finish a proof. Choose one field to see its cost.';
  if(n===1)text='Characteristic '+chars[0]+' alone gives exponential cost in all four models. Either remaining field suffices as a partner if the two can exchange clauses.';
  if(n===2)text='The pair '+label+' is a minimal basis for exchange. With these two fields, even arbitrary queries about the original bits leave pure case analysis exponentially expensive.';
  if(n===3)text='With all three fields, a constant-depth case tree suffices. The full set is the only minimal basis for pure cases, while any pair forms a basis for exchange.';
  panel.querySelector('.cx-result').textContent=text;
 }
 for(const panel of document.querySelectorAll(selector))select(panel,3);
 document.addEventListener('click',event=>{
  const b=event.target.closest(selector+' button[data-cx-mask]');
  if(b)select(b.closest(selector),Number(b.dataset.cxMask));
 });
})();
