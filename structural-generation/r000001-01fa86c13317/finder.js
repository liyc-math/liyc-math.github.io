(() => {
'use strict';
const roman=['','I','II','III','IV','V','VI','VII','VIII'], data=window.SGT138;
function norm(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9.]+/g,' ').trim()}
function el(tag,text,cl){let n=document.createElement(tag);if(text)n.textContent=text;if(cl)n.className=cl;return n}
const alias={thm:'theorem',prop:'proposition',cor:'corollary',def:'definition',lem:'lemma',sec:'section',eq:'equation',ch:'chapter',vol:'volume',prob:'problem',qn:'problem',question:'problem',questions:'problem',app:'appendix',appendices:'appendix',subsec:'subsection'};
const entries=data?.map(r=>({r,num:norm(r.number),title:norm(r.title),text:norm([r.kind,r.number,r.title,r.keywords,r.status,r.chapter].join(' '))}));
for(const box of document.querySelectorAll('.sgt-find')){
 if(box.dataset.ready)continue;
 box.dataset.ready='1';
 if(!entries){box.querySelector('.sgt-tip').textContent='Search is unavailable. Use the reading guide below or reload this page.';continue}
 const root=box.dataset.root, form=box.querySelector('form'), [input,type,vol]=form.querySelectorAll('input,select');
 const status=box.querySelector('.sgt-count'), hits=box.querySelector('.sgt-hits'),more=box.querySelector('.sgt-more');
 const kinds=[...new Set(data.map(r=>r.kind))].sort();
 for(const k of kinds)type.add(new Option(k+' ('+data.filter(x=>x.kind===k).length+')',k));
 let visible=[],shown=0;
 const stack=[],back=el('button','← Back to previous search','sgt-back');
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
   const v=roman[r.volume],node=el('div','','sgt-row'),label=el('b',r.kind+(r.number?' '+r.number:''));
   const details=[r.volume?'Vol. '+v:'Collected book',r.status||(r.core?'Guide selection':'')].filter(Boolean);
   label.append(el('small',details.join(' · ')));
   const links=el('div','','sgt-links');
   function link(t,name,pg){
    if(!pg)return;
    const a=el('a',t+' · p. '+pg);
    a.href=root+name+'.pdf#page='+pg;a.rel='noopener';a.target='_blank';links.append(a)
   }
   const f='volume-'+String(r.volume).padStart(2,'0');
   link('Book','monograph',r.page);link('Vol. '+v,f,r.volumePage);
   link('Proof','monograph',r.proof);link(v+' proof',f,r.volumeProof);
   link('Conclusion','monograph',r.completion);link(v+' end',f,r.volumeEnd);
   link('Register','monograph',r.registerPage);link('Guide','guide',r.guidePage);link('VIII register','volume-08',r.registerVolumePage);
   link('Overview','overview',r.overviewPage);
   const summary=el('div',r.title);
   node.append(label,summary,links);
   const anchor=(name,href)=>{const a=el('a',name);a.href=href;a.target='_blank';a.rel='noopener';return a};
   if(r.paperURL)links.append(anchor('Paper record',r.paperURL));
   if(r.papers)for(const j of r.papers){const t=data[j];links.append(anchor(t.number+' · paper',t.paperURL))}
   const groups=[['places','In the book'],['cites','References'],['mentioned','Cited by']].filter(([key])=>r[key]?.length);
   if(groups.length){
    const panel=el('div','','sgt-cross');
    for(const [key,cap]of groups){
     const det=el('details'),list=el('ol');
     det.append(el('summary',cap+' ('+r[key].length+')'),list);
     if(key==='places')det.open=true;
     for(const j of r[key]){
      const t=data[j],title=t.kind+' '+t.number,li=el('li'),open=el('button',title,'sgt-target'),pages=el('div');
      open.type='button';open.title='Find '+title;open.onclick=()=>{
       stack.push([input.value,type.value,vol.value,shown,window.scrollY]);
       input.value=title;vol.value=type.value='';find();box.scrollIntoView({block:'start'});
      };
      const volfile='volume-'+String(t.volume).padStart(2,'0')+'.pdf#page=';
      pages.append(anchor('Book · p. '+t.page,root+'monograph.pdf#page='+t.page),anchor(roman[t.volume]+' · p. '+t.volumePage,root+volfile+t.volumePage));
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
 const copy=box.querySelector('.sgt-copy');
 copy.onclick=async()=>{
  const url=new URL('https://liyc-math.github.io/structural-generation.html?edition=r000001-01fa86c13317#finder');
  for(const [key,val] of [['q',input.value],['type',type.value],['volume',vol.value]])if(val)url.searchParams.set(key,val);
  try{await navigator.clipboard.writeText(url.href);copy.textContent='Link copied'}catch(_){window.prompt('Copy this search link',url.href)}
 };
 function find(){
  back.hidden=!stack.length;
  let raw=input.value.trim().replace(/^§\s*([a-z])$/i,'appendix $1').replace(/§\s*(\d+\.\d+\.\d+)/g,' subsubsection $1').replace(/§\s*([a-zA-Z0-9]+\.\d+)/g,' subsection $1').replace(/§/g,' section ');
  raw=raw.replace(/^(定理|推论|引理|命题|定义|小节|节|例|问题|公式|章|论文|附录)\s*/,(_,k)=>({'定理':'Theorem','推论':'Corollary','引理':'Lemma','命题':'Proposition','定义':'Definition','小节':'Subsection','节':'Section','例':'Example','问题':'Problem','公式':'Equation','章':'Chapter','论文':'Paper','附录':'Appendix'}[k]+' '));
  let q=norm(raw.replace(/\s*\.\s*/g,'.')).replace(/^\.+|\.+$/g,'');
  q=q.replace(/^([a-z]+)\.?(?=\s|$)/,(_,k)=>alias[k]||k);
  const st=q.match(/^(open|partial|resolved|reduction|superseded|closed|partly resolved|partially resolved)(?: (?:questions?|problems?))?(?: |$)/);
  const state=st?st[1].replace(/part(ial)?ly resolved/,'partial').replace('closed','resolved'):'';
  if(st)q=q.slice(st[0].length).trim();
  const core=/^(?:core|principal|selected)(?: results?| theorems?)?$/.test(q);
  const reg=/^(?:register|problem register|question register)$/.test(q);
  const parts=q.split(' '), kind=kinds.find(k=>[k.toLowerCase(),k.toLowerCase()+'s'].includes(parts[0]));
  if(kind)parts.shift();
  const ref=parts.join(' ').trim().replace(/^sg\s*(\d{1,2})$/,(_,i)=>'sg'+i.padStart(2,'0')).replace(/^q\s+(\d+)$/,'q$1');
  const id=/^(?:[ivx]+|[a-z]|\d+[ab]?|q\d+)(?:\.\d+){0,2}$/.test(ref),code=/^sg\d\d$/.test(ref);
  hits.replaceChildren();shown=0;more.hidden=true;copy.hidden=true;copy.textContent='Copy search link';status.textContent='';
  const star=(raw.match(/\*+/)||[])[0];
  if(!q&&!type.value&&!vol.value&&!state&&!star)return;
  visible=entries.filter(({r,num,text})=>{
   if(type.value&&type.value!==r.kind||vol.value&&Number(vol.value)!==(r.volume||0))return false;
   if(kind&&r.kind!==kind&&!(id&&['Question','Problem'].includes(kind)&&['Question','Problem'].includes(r.kind)))return false;
   if(state&&norm(r.status)!==state)return false;
   if(star)return r.kind==='Equation'&&r.number===star;
   if(core)return r.core;
   if(reg)return !!r.status;
   if(!ref)return true;
   if(id){
    if(r.kind==='Section'&&r.number.includes('–')){
     const range=r.number.match(/^(\d+)\.(\d+)–(\d+)$/),bits=ref.split('.');
     if(range&&bits.length===2&&bits[0]===range[1]&&+bits[1]>=+range[2]&&+bits[1]<=+range[3])return true;
    }
    return num===ref||(r.kind==='Chapter'&&kind==='Chapter'&&num.split('.')[1]===ref)
   }
   if(code)return num===ref||text.split(' ').includes(ref);
   
   return parts.every(t=>text.includes(t))
  });
  if(core)visible.sort((a,b)=>a.r.order-b.r.order);
  else if(ref)visible.sort((a,b)=>Number(b.num===ref)-Number(a.num===ref)||Number(b.title.includes(ref))-Number(a.title.includes(ref)));
  copy.hidden=!visible.length;render()
 }
 more.onclick=render;form.onsubmit=e=>{e.preventDefault();find()};form.onreset=()=>{stack.length=0;setTimeout(find,0)};
 input.oninput=type.onchange=vol.onchange=()=>{stack.length=0;find()};
 for(const b of box.querySelectorAll('[data-query]'))b.onclick=()=>{stack.length=0;input.value=b.dataset.query;type.value=vol.value='';find()};
 box.querySelector('.sgt-controls').hidden=false;
 const tag=new URLSearchParams(location.search);
 if(tag.has('q'))input.value=tag.get('q').slice(0,160);
 if(tag.has('type')&&kinds.includes(tag.get('type')))type.value=tag.get('type');
 if(tag.has('volume')&&/^[0-8]$/.test(tag.get('volume')))vol.value=tag.get('volume');
 find();
}
})();
;(() => {
 'use strict';
 const sel = '[data-gx-example]';
 const notes = [
  '',
  'With one leaf only the generator is available in each algebra.',
  'Two leaves give x² and e₁. Each span now has dimension two.',
  'A third leaf gives x³. In the second algebra, multiplying e₀ by e₁ in either order gives zero.',
  'Four leaves reach x⁴ and e₂. Only the powers span all four dimensions.',
  'The powers already span the algebra. A fifth leaf adds nothing to the span of the squares.',
  'Six leaves still miss e₃. The last product must join two copies of e₂.',
  'Seven leaves fall one short. Each of the two branches needed for e₃ requires four leaves.',
  'Eight leaves give e₃. Both spans now have dimension four, reached at lengths four and eight respectively.'
 ];
 function render(box, n) {
  for (const button of box.querySelectorAll('[data-gx-budget]')) {
   button.disabled=false;
   button.setAttribute('aria-pressed',String(Number(button.dataset.gxBudget)===n));
  }
  for (const el of box.querySelectorAll('[data-gx-cost]')) {
   const ready=Number(el.dataset.gxCost)<=n;
   el.classList.toggle('gx-on',ready);
   el.classList.toggle('gx-off',!ready);
  }
  const dims=Array.from(box.querySelectorAll('.gx-tree'),svg=>new Set(Array.from(svg.querySelectorAll('g.gx-on'),g=>g.dataset.gxCost)).size);
  box.querySelector('.gx-powers').textContent=dims[0];
  box.querySelector('.gx-squares').textContent=dims[1];
  const note=box.querySelector('.gx-note');
  note.textContent=notes[n];
  note.setAttribute('aria-label','Powers '+dims[0]+' of 4. Squares '+dims[1]+' of 4. '+notes[n]);
 }
 for (const box of document.querySelectorAll(sel)) render(box,4);
 document.addEventListener('click',e=>{
  const b=e.target.closest(sel+' button[data-gx-budget]');
  if(b)render(b.closest(sel),Number(b.dataset.gxBudget));
 });
})();
