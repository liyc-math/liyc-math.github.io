(() => {
'use strict';
const roman=['','I','II','III','IV','V','VI','VII','VIII'], data=window.SDT144;
function norm(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9.]+/g,' ').trim()}
function el(tag,text,cl){let n=document.createElement(tag);if(text)n.textContent=text;if(cl)n.className=cl;return n}
const alias={thm:'theorem',prop:'proposition',cor:'corollary',def:'definition',lem:'lemma',sec:'section',eq:'equation',ch:'chapter',vol:'volume',prob:'question',problem:'question',problems:'question',subsec:'subsection'};
const entries=data?.map(r=>({r,num:norm(r.number),title:norm(r.title),text:norm([r.kind,r.number,r.title,r.keywords,r.status,r.heading].join(' '))}));
for(const box of document.querySelectorAll('.sdt-find')){
 if(box.dataset.ready)continue;
 box.dataset.ready='1';
 if(!entries){box.querySelector('.sdt-tip').textContent='Search is unavailable. Use the reading guide below or reload this page.';continue}
 const root=box.dataset.root, form=box.querySelector('form'), [input,type,vol]=form.querySelectorAll('input,select');
 const status=box.querySelector('.sdt-count'), hits=box.querySelector('.sdt-hits'),more=box.querySelector('.sdt-more');
 const kinds=[...new Set(data.map(r=>r.kind))].sort();
 for(const k of kinds)type.add(new Option(k+' ('+data.filter(x=>x.kind===k).length+')',k));
 let visible=[],shown=0;
 function render(){
  const frag=document.createDocumentFragment();
  for(const {r} of visible.slice(shown,shown+10)){
   const v=roman[r.volume],node=el('div','','sdt-row'),label=el('b',r.kind+(r.number?' '+r.number:''));
   const details=[r.volume?'Vol. '+v:'Collected book',r.status||(r.core?'Core result':'')].filter(Boolean);
   label.append(el('small',details.join(' · ')));
   const links=el('div','','sdt-links');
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
   link('Overview','overview',r.overviewPage);link('Core list','monograph',r.corePage);
   if(r.paperURL){link(r.bookResult,'monograph',r.target);link('Vol. '+roman[r.targetVolume],'volume-'+String(r.targetVolume).padStart(2,'0'),r.volumeTarget);const a=el('a','Paper record');a.href=r.paperURL;links.append(a)}
   node.append(label,el('div',r.title),links);frag.append(node);
  }
  hits.append(frag);shown=hits.children.length;more.hidden=shown>=visible.length;
  status.textContent=visible.length?(shown<visible.length?'Showing '+shown+' of ':'')+visible.length+' '+(visible.length===1?'entry':'entries'):'No matches. Check the number or clear the filters.';
 }
 function find(){
  let q=norm(input.value.replace(/§\s*(\d+\.\d+)/g,' subsection $1').replace(/§/g,' section ').replace(/^(定理|推论|引理|命题|定义|小节|节|例|问题|公式|章)\s*/,(_,k)=>({'定理':'Theorem','推论':'Corollary','引理':'Lemma','命题':'Proposition','定义':'Definition','小节':'Subsection','节':'Section','例':'Example','问题':'Question','公式':'Equation','章':'Chapter'}[k]+' ')).replace(/\s*\.\s*/g,'.')).replace(/^\.+|\.+$/g,'');
  q=q.replace(/^([a-z]+)\.?(?=\s|$)/,(_,k)=>alias[k]||k);
  const st=q.match(/^(open|partly resolved|partially resolved|resolved)(?: questions?)?(?: |$)/);
  const state=st?st[1].replace('partially','partly'):'';
  if(st)q=q.slice(st[0].length).trim();
  const core=/^core(?: results?)?$/.test(q);
  const parts=q.split(' '), kind=kinds.find(k=>[k.toLowerCase(),k.toLowerCase()+'s'].includes(parts[0]));
  if(kind)parts.shift();
  const ref=parts.join(' ').trim().replace(/^sd\s*(\d{1,2})$/,(_,i)=>'sd'+i.padStart(2,'0'));
  const id=/^(?:[ivx]+|\d+)(?:\.\d+){0,2}$/.test(ref),code=/^sd\d\d$/.test(ref);
  hits.replaceChildren();shown=0;more.hidden=true;status.textContent='';
  const star=input.value.includes('*');
  if(!q&&!type.value&&!vol.value&&!state&&!star)return;
  visible=entries.filter(({r,num,text})=>{
   if(type.value&&type.value!==r.kind||kind&&r.kind!==kind||vol.value&&Number(vol.value)!==(r.volume||0))return false;
   if(state&&norm(r.status)!==state)return false;
   if(star)return r.kind==='Equation'&&r.number.includes('*');
   if(core)return r.core;
   if(!ref)return true;
   if(id)return num===ref||(r.kind==='Chapter'&&kind==='Chapter'&&num.split('.')[1]===ref);
   if(code)return num===ref||text.split(' ').includes(ref);
   return parts.every(t=>text.includes(t))
  });
  if(core)visible.sort((a,b)=>a.r.order-b.r.order);
  else if(ref&&!id)visible.sort((a,b)=>Number(b.num===ref)-Number(a.num===ref)||Number(b.title.includes(ref))-Number(a.title.includes(ref)));
  render()
 }
 more.onclick=render;form.onsubmit=e=>{e.preventDefault();find()};form.onreset=()=>setTimeout(find,0);
 input.oninput=find;type.onchange=vol.onchange=find;
 for(const b of box.querySelectorAll('[data-query]'))b.onclick=()=>{input.value=b.dataset.query;type.value=vol.value='';find()};
 box.querySelector('.sdt-controls').hidden=false;
 const tag=new URLSearchParams(location.search);
 if(tag.has('q')){input.value=tag.get('q').slice(0,160);find()}
}
})();
(() => {
  'use strict';
  const marker=Symbol.for('liyc.structuralDependencyExample');
  if(document[marker])return;
  document[marker]=true;
  const all = Array.from({length:16}, (_,i)=>i), triples = [7,11,13,14];
  const contains = (set,sub) => (set & sub) === sub;
  const letters = mask => [...'abcdh'].filter((_,i)=>mask & (1<<i)).join('');
  const sentence = t => letters(t)+' ⇒ '+letters(t^15);
  const model = rows => all.filter(m=>!triples.includes(m)).concat(rows.flatMap(t=>[t,t]));
  const close = (objects,input) => objects.reduce((c,x)=>contains(x,input) ? c & x : c,15);
  function proof(objects,valid) {
    const rules=[], pairs=[];
    if(valid.length>2) {
      pairs.push(3,12);
      for(const p of pairs) rules.push([p,16]);
      for(const t of valid) rules.push([16 | ((t&3)===3 ? (t&12) : (t&3)),15^t]);
    } else if(valid.length) {
      const p = [3,5,6,9,10,12].find(x=>valid.every(t=>contains(t,x)));
      pairs.push(p); rules.push([p,16]);
      for(const t of valid) rules.push([16 | (t^p),15^t]);
    }
    // Check soundness with the chosen interpretation of h, then compute all visible closures.
    const ok=objects.every(x=>{
      const y=pairs.some(p=>contains(x,p)) ? (x|16) : x;
      return rules.every(([b,h])=>!contains(y,b)||contains(y,h));
    }) && all.every(input=>{
      let z=input,prev;
      do {prev=z;for(const [b,h] of rules)if(contains(z,b)) z|=h} while(prev!==z);
      return close(objects,input)===(z&15);
    });
    return {pairs,rules,ok};
  }
  function render(root){
    const get=s=>root.querySelector('.sd-'+s);
    const rows=[...root.querySelectorAll('[data-sd-mask]')];
    const selected=rows.filter(row=>row.classList.contains('sd-extra')).map(row=>Number(row.dataset.sdMask));
    const objects=model(selected);
    const valid=[],invalid=[];
    for(const row of rows){
      const t=Number(row.dataset.sdMask), on=selected.includes(t);
      const n=objects.filter(x=>contains(x,t)&&!contains(x,15^t)).length;
      const btn=row.querySelector('[data-sd-toggle]');
      btn.firstChild.nodeValue=on?'− 2 ':'+ 2 ';
      btn.setAttribute('aria-label',(on?'Remove':'Add')+' two objects with exactly '+letters(t).split('').join(', '));
      row.querySelector('.sd-fail').textContent=n;
      row.querySelector('.sd-mod').textContent=n%2;
      (n===0 ? valid:invalid).push(t);
    }
    const {pairs,rules,ok}=proof(objects,valid);
    get('count').textContent=objects.length+' objects · '+valid.length+' valid '+(valid.length===1?'implication':'implications')+' out of 4';
    get('cost').textContent=ok ? (rules.length ? rules.length+' rules suffice':'No rules are needed') : 'Check failed';
    const why=['All four implications hold. Each triple occurs only on the object with all four labels.',
      'Only '+sentence(invalid[0]||7)+' fails. The minimum falls from six rules to five, but all four counts stay zero modulo two.',
      'Two implications fail. Each has two counterexamples, so both failures disappear modulo two.',
      'Only '+sentence(valid[0]||7)+' holds. A parity count cannot distinguish it from the three failed implications.',
      'Every implication in the table fails twice. The four parity counts still agree with the starting model.'];
    get('change').textContent=why[invalid.length];
    get('meaning').textContent=pairs.length===2?'Let h = (a ∧ b) ∨ (c ∧ d).':pairs.length?'Let h = '+letters(pairs[0]).split('').join(' ∧ ')+'.':'Every input is already closed. The empty list suffices.';
    get('rules').replaceChildren(...rules.map(([b,h])=>{
      const e=document.createElement('span');e.textContent=letters(b)+' → '+letters(h);return e;
    }));
    get('checked').textContent=ok ? 'The rules are sound on all '+objects.length+' objects and give the correct visible closure for all 16 inputs.' : 'The rule list did not pass verification.';
  }
  function init(){
    for(const root of document.querySelectorAll('[data-sd-example]')){
      render(root);
      root.querySelectorAll('button').forEach(b=>b.disabled=false);
    }
  }
  // Archived panels are cloned after the page loads. Delegate only clicks inside this example.
  document.addEventListener('click',event=>{
    const btn=event.target.closest?.('[data-sd-example] button');
    if(!btn||btn.disabled||event.defaultPrevented)return;
    const root=btn.closest('[data-sd-example]');
    if(btn.hasAttribute('data-sd-toggle'))btn.closest('[data-sd-mask]').classList.toggle('sd-extra');
    else if(btn.hasAttribute('data-sd-reset')||btn.hasAttribute('data-sd-preface')){
      for(const row of root.querySelectorAll('[data-sd-mask]'))row.classList.toggle('sd-extra',btn.hasAttribute('data-sd-preface')&&row.dataset.sdMask==='7');
    }else return;
    render(root);
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
