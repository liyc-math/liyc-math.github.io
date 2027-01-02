(() => {
'use strict';
const roman=['','I','II','III','IV','V','VI','VII','VIII'], data=window.CT148;
function norm(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9.]+/g,' ').trim()}
function el(tag,text,cl){let n=document.createElement(tag);if(text)n.textContent=text;if(cl)n.className=cl;return n}
const alias={thm:'theorem',prop:'proposition',cor:'corollary',def:'definition',lem:'lemma',sec:'section',eq:'equation',ch:'chapter',vol:'volume',prob:'problem',qn:'question',subsec:'subsection'};
const entries=data?.map(r=>({r,num:norm(r.number),title:norm(r.title),text:norm([r.kind,r.number,r.title,r.keywords,r.status,r.chapter].join(' '))}));
for(const box of document.querySelectorAll('.ct-find')){
 if(box.dataset.ready)continue;
 box.dataset.ready='1';
 if(!entries){box.querySelector('.ct-tip').textContent='Search is unavailable. Use the reading guide below or reload this page.';continue}
 const root=box.dataset.root, form=box.querySelector('form'), [input,type,vol]=form.querySelectorAll('input,select');
 const status=box.querySelector('.ct-count'), hits=box.querySelector('.ct-hits'),more=box.querySelector('.ct-more');
 const kinds=[...new Set(data.map(r=>r.kind))].sort();
 for(const k of kinds)type.add(new Option(k+' ('+data.filter(x=>x.kind===k).length+')',k));
 let visible=[],shown=0;
 function render(){
  const frag=document.createDocumentFragment();
  for(const {r} of visible.slice(shown,shown+10)){
   const v=roman[r.volume],node=el('div','','ct-row'),label=el('b',r.kind+(r.number?' '+r.number:''));
   const details=[r.volume?'Vol. '+v:'Collected book',r.status||(r.core?'Principal theorem':'')].filter(Boolean);
   label.append(el('small',details.join(' · ')));
   const links=el('div','','ct-links');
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
   link('Overview','overview',r.overviewPage);link('Principal list','monograph',r.corePage);
   if(r.paperURL){link(r.bookResult,'monograph',r.target);link('Vol. '+roman[r.targetVolume],'volume-'+String(r.targetVolume).padStart(2,'0'),r.volumeTarget);if(r.second){link(r.secondResult,'monograph',r.second);link('Vol. '+roman[r.secondVolume],'volume-'+String(r.secondVolume).padStart(2,'0'),r.secondVP)}const a=el('a','Paper record');a.href=r.paperURL;links.append(a)}
   node.append(label,el('div',r.title),links);frag.append(node);
  }
  hits.append(frag);shown=hits.children.length;more.hidden=shown>=visible.length;
  status.textContent=visible.length?(shown<visible.length?'Showing '+shown+' of ':'')+visible.length+' '+(visible.length===1?'entry':'entries'):'No matches. Check the number or clear the filters.';
 }
 const copy=box.querySelector('.ct-copy');
 copy.onclick=async()=>{
  const url=new URL('https://liyc-math.github.io/compatibility.html?edition=r000001-8f03010a9546#finder');
  for(const [key,val] of [['q',input.value],['type',type.value],['volume',vol.value]])if(val)url.searchParams.set(key,val);
  try{await navigator.clipboard.writeText(url.href);copy.textContent='Link copied'}catch(_){window.prompt('Copy this search link',url.href)}
 };
 function find(){
  let raw=input.value.trim().replace(/§\s*(\d+\.\d+\.\d+)/g,' subsubsection $1').replace(/§\s*(\d+\.\d+)/g,' subsection $1').replace(/§/g,' section ');
  raw=raw.replace(/^(定理|推论|引理|命题|定义|小节|节|例|问题|公式|章|论文)\s*/,(_,k)=>({'定理':'Theorem','推论':'Corollary','引理':'Lemma','命题':'Proposition','定义':'Definition','小节':'Subsection','节':'Section','例':'Example','问题':'Problem','公式':'Equation','章':'Chapter','论文':'Paper'}[k]+' '));
  let q=norm(raw.replace(/\s*\.\s*/g,'.')).replace(/^\.+|\.+$/g,'');
  q=q.replace(/^([a-z]+)\.?(?=\s|$)/,(_,k)=>alias[k]||k);
  const st=q.match(/^(open|conditional|partial|closed|partly resolved|partially resolved|resolved)(?: (?:questions?|problems?))?(?: |$)/);
  const state=st?st[1].replace(/part(ial)?ly resolved/,'partial').replace('resolved','closed'):'';
  if(st)q=q.slice(st[0].length).trim();
  const core=/^(?:core|principal)(?: results?| theorems?)?$/.test(q);
  const reg=/^(?:register|problem register|question register)$/.test(q);
  const parts=q.split(' '), kind=kinds.find(k=>[k.toLowerCase(),k.toLowerCase()+'s'].includes(parts[0]));
  if(kind)parts.shift();
  const ref=parts.join(' ').trim().replace(/^ct\s*(\d{1,2})$/,(_,i)=>'ct'+i.padStart(2,'0')).replace(/^q\s+(\d+)$/,'q$1');
  const id=/^(?:[ivx]+|\d+[ab]?|q\d+)(?:\.\d+){0,2}$/.test(ref),code=/^ct\d\d$/.test(ref);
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
    if(r.kind==='Section'&&r.section===ref&&/^\d+$/.test(ref))return true;
    if(r.kind==='Section'&&r.number.includes('–')){
     const range=r.number.match(/^(\d+)\.(\d+)–(\d+)$/),bits=ref.split('.');
     if(range&&bits.length===2&&bits[0]===range[1]&&+bits[1]>=+range[2]&&+bits[1]<=+range[3])return true;
    }
    return num===ref||(r.kind==='Chapter'&&kind==='Chapter'&&num.split('.')[1]===ref)
   }
   if(code)return num===ref||text.split(' ').includes(ref);
   if(kind==='Equation'&&['l','c'].includes(ref))return num===ref;
   return parts.every(t=>text.includes(t))
  });
  if(core)visible.sort((a,b)=>a.r.order-b.r.order);
  else if(ref)visible.sort((a,b)=>Number(b.num===ref)-Number(a.num===ref)||Number(b.title.includes(ref))-Number(a.title.includes(ref)));
  copy.hidden=!visible.length;render()
 }
 more.onclick=render;form.onsubmit=e=>{e.preventDefault();find()};form.onreset=()=>setTimeout(find,0);
 input.oninput=find;type.onchange=vol.onchange=find;
 for(const b of box.querySelectorAll('[data-query]'))b.onclick=()=>{input.value=b.dataset.query;type.value=vol.value='';find()};
 box.querySelector('.ct-controls').hidden=false;
 const tag=new URLSearchParams(location.search);
 if(tag.has('q'))input.value=tag.get('q').slice(0,160);
 if(tag.has('type')&&kinds.includes(tag.get('type')))type.value=tag.get('type');
 if(tag.has('volume')&&/^[0-8]$/.test(tag.get('volume')))vol.value=tag.get('volume');
 find();
}
})();
;(() => {
  'use strict';
  const tab = ['000','011','101','110'];
  const selector = '[data-cx-example]';
  function render(box) {
    const q = cls => box.querySelector('.cx-' + cls);
    const pairs = box.querySelector('[data-cx-kind="pair"]').getAttribute('aria-pressed') === 'true';
    const ring = q('ring').value, mod = Number(ring);
    const tests = pairs ? ['XY','YZ','XZ'] : ['X','Y','Z'];
    const rows = box.querySelectorAll('tbody tr');
    const matches = tests.map((test,i) => {
      const found=tab.filter(row => [...test].every(col => row['XYZ'.indexOf(col)] === '1'));
      const cells = rows[i].cells;
      cells[0].textContent = test;
      cells[1].textContent = pairs ? '11' : '1';
      cells[2].textContent = found.join(', ');
      return found[0];
    });
    const yes = !pairs && (ring === 'Q' || mod % 2 === 1);
    box.classList.toggle('cx-yes',yes);
    q('verdict').textContent = yes ? 'A common witness exists' : 'No common witness';
    let reason, detail;
    if (pairs) {
      reason = 'The XY test forces the row ' + matches[0] + '. The YZ test forces ' + matches[1] + '. The same weights cannot give both answers.';
      detail = 'For each pair, the four rows give four distinct readings. The row giving 11 must have weight one and the other three must have weight zero. The XZ test picks yet another row, ' + matches[2] + '.';
    } else {
      detail = 'Give the four rows weights a, b, c, d in the order above. Matching the ones requires c + d = b + d = b + c = 1. Thus b = c = d and 2c = 1. Total weight one forces a = −c.';
      if (ring === 'Z') {
        reason = 'Each row contributes an even number of ones. Every integer combination still gives an even total. The three readings require a total of three.';
      } else if (ring === 'Q') {
        reason = 'Give 000 weight −½ and each of the other three rows weight ½. For any one bit, the two matching rows have total weight one. The other two weights cancel.';
      } else if (yes) {
        const c = (mod + 1) / 2;
        reason = 'Modulo ' + mod + ', give 000 weight ' + (mod - c) + ' and the other three rows weight ' + c + ' each. Every matching pair of rows contributes ' + (c * 2) + ', which equals one modulo ' + mod + '.';
        detail += ' For this modulus, c = ' + c + ' works.';
      } else {
        reason = 'Modulo ' + mod + ', the last three rows must have equal weight. Twice this weight must equal one, which is impossible for an even modulus.';
      }
    }
    q('reason').textContent = reason;
    q('detail').textContent = detail;
  }
  function init(){
    document.querySelectorAll(selector).forEach(box => {
      render(box);
      box.querySelectorAll('button,select').forEach(el => el.disabled = false);
    });
  }
  document.addEventListener('click',event => {
    const btn = event.target.closest?.(selector+' [data-cx-kind]');
    if (!btn || btn.disabled || event.defaultPrevented) return;
    const box = btn.closest(selector);
    box.querySelectorAll('[data-cx-kind]').forEach(el => el.setAttribute('aria-pressed',String(el === btn)));
    render(box);
  });
  document.addEventListener('change',event => {
    const sel = event.target.closest?.(selector+' .cx-ring');
    if (sel && !sel.disabled) render(sel.closest(selector));
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
