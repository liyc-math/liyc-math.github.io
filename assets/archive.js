(() => {
'use strict';
const $ = id => document.getElementById(id);
const categories = [
 ['Coding Theory', /\b(cod(e|es|ing)|hamming|reed.solomon|grs|mds)\b/i, ['94']],
 ['Combinatorics & Finite Fields', /\b(combinatori\w*|finite fields?|cyclically covering|graph theory|matroid|designs?|enumerat\w*)\b/i, ['05','12']],
 ['Algebra', /\b(algebraic structures?|group theory|representations?|ring theory|modules?|algebras?|galois)\b/i, ['13','16','17','18','20']],
 ['Number Theory & Arithmetic Geometry', /\b(arithmetic|diophantine|number theory|heron|elliptic curves?|rational points?|prime numbers?|p-adic)\b/i, ['11']],
 ['Algebraic Geometry', /\b(algebraic geometry|calabi.yau|k3|hodge|chow|motivic?|schemes?|torelli|variet(y|ies)|grothendieck|parshin|beilinson)\b/i, ['14']],
 ['Geometry & Topology', /\b(geometr(y|ic)|manifolds?|topolog\w*|holonomy|curvature|polygons?|closed chains|symplectic)\b/i, ['51','52','53','54','55','57','58']],
 ['Analysis & Mathematical Physics', /\b(analysis|differential equations?|harmonic analysis|operator theory|mathematical physics|quantum|spectral theory|pde)\b/i, ['26','28','30','31','32','33','34','35','37','42','43','44','45','46','47','49','70','76','78','80','81','82','83','85','86']],
 ['Other Mathematics', /$^/, []]
];
// Decode common legacy TeX accents without changing stored metadata or math commands.
const cleanTitle = s => String(s||'').replace(/\{\\(["'`^~=.])\s*\{?([A-Za-z])\}?\}|\\(["'`^~=.])\s*\{?([A-Za-z])\}?/g,(_,a,b,c,d)=>((b||d)+({'"':'\u0308',"'":'\u0301','`':'\u0300','^':'\u0302','~':'\u0303','=':'\u0304','.':'\u0307'}[a||c]||'')).normalize('NFC'));
for(const el of document.querySelectorAll('.paper-title,.update-row h3 a,.detail-main h1')){if(!el.children.length)el.textContent=cleanTitle(el.textContent);}
const normal = s => cleanTitle(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
const list = document.querySelector('[data-paper-list]');
if (!list && location.pathname === '/' && location.hash) {
 let id; try {id = decodeURIComponent(location.hash.slice(1));} catch (_) {}
 if(id && !document.getElementById(id) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && !['research','problems','resources','main','contact','preprints'].includes(id)) location.replace('/papers.html#'+encodeURIComponent(id));
}
if (list && $('paper-search')) {
 const input=$('paper-search'), topic=$('paper-topic'), status=$('paper-status'), kind=$('paper-kind'), year=$('paper-year'), sort=$('paper-sort');
 const articles=[...list.querySelectorAll('article[data-paper-kind]')];
 const entries=articles.map((a,i)=>{
  const d=a.dataset, explicit=(d.paperTopics||'').split('|').map(x=>x.trim()).filter(Boolean);
  const msc=(d.paperMsc||'').match(/\b\d{2}(?=[A-Z-])/gi)||[];
  const clues=[d.paperTitle,d.paperKeywords].join(' ');
  const inferred=categories.filter(([,rx,codes])=>rx.test(clues)||msc.some(x=>codes.includes(x))).map(([name])=>name);
  const topics=explicit.length?explicit:inferred.length?inferred:['Unclassified'];
  const line=a.querySelector('[data-category-line]');
  if(line){line.textContent=(explicit.length?'':inferred.length?'Suggested: ':'')+topics.join(' · ');line.hidden=false;}
  const publication=d.paperPublished||'', first=d.paperFirst||'', updated=d.paperUpdated||'';
  // Only independent manuscripts may fall back to first archive date for publication sorting.
  const date=publication||(d.paperKind==='local'?first:'');
  const sources=new Set([d.paperKind,...(d.paperSources||'').split(/\s+/)]);
  return {a,i,topics,updated,date,year:(publication||first).slice(0,4),sources,title:cleanTitle(d.paperTitle),kind:d.paperKind,hay:normal([a.textContent,d.paperMsc,topics.join(' ')].join(' '))};
 });
 const option=(el,value,label=value)=>{const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o);};
 const topics=[...new Set(entries.flatMap(e=>e.topics))];
 for(const t of [...categories.map(c=>c[0]).filter(t=>topics.includes(t)),...topics.filter(t=>!categories.some(c=>c[0]===t)).sort()])option(topic,t);
 for(const y of [...new Set(entries.map(e=>e.year).filter(Boolean))].sort().reverse())option(year,y);
 const params=new URLSearchParams(location.search);input.value=params.get('q')||'';
 for(const [el,key] of [[topic,'topic'],[status,'status'],[kind,'source'],[year,'year'],[sort,'sort']])if([...el.options].some(o=>o.value===params.get(key)))el.value=params.get(key);
 let page=1, pageSize=15, target='';try{target=decodeURIComponent(location.hash.slice(1));}catch(_){}
 const update=(focusHash=false)=>{
  const words=normal(input.value).trim().split(/\s+/).filter(Boolean);
  const matches=entries.filter(e=>(topic.value==='all'||e.topics.includes(topic.value))&&(status.value==='all'||(status.value==='journal'?e.kind==='journal':e.kind!=='journal'))&&(kind.value==='all'||e.sources.has(kind.value))&&(year.value==='all'||e.year===year.value)&&words.every(w=>e.hay.includes(w)));
  matches.sort((a,b)=>sort.value==='title'?a.title.localeCompare(b.title,'en')||a.i-b.i:sort.value==='published'?(b.date||'').localeCompare(a.date||'')||b.updated.localeCompare(a.updated)||a.i-b.i:b.updated.localeCompare(a.updated)||a.i-b.i);
  if(focusHash&&target){const n=matches.findIndex(e=>e.a.id===target);if(n>=0)page=Math.floor(n/pageSize)+1;}
  const pages=Math.max(1,Math.ceil(matches.length/pageSize));page=Math.min(page,pages);
  for(const e of entries)e.a.hidden=true;
  for(const e of matches){list.append(e.a);}
  const shown=matches.slice((page-1)*pageSize,page*pageSize);for(const e of shown)e.a.hidden=false;
  $('paper-count').textContent=`${matches.length} of ${entries.length} papers`;
  $('no-paper-matches').hidden=matches.length!==0||entries.length===0;
  $('paper-pager').hidden=matches.length<=pageSize;
  $('paper-page').textContent=matches.length?`Showing ${(page-1)*pageSize+1}–${Math.min(page*pageSize,matches.length)} · Page ${page} of ${pages}`:'No results';
  $('paper-prev').disabled=page===1;$('paper-next').disabled=page===pages;
  if(focusHash&&target){const e=shown.find(e=>e.a.id===target);if(e)requestAnimationFrame(()=>e.a.scrollIntoView({block:'start'}));}
 };
 const resetHash=()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search);target='';};
 const changed=()=>{page=1;resetHash();update();};
 input.addEventListener('input',changed);for(const el of [topic,status,kind,year,sort])el.addEventListener('change',changed);
 $('paper-reset').addEventListener('click',()=>{input.value='';topic.value=status.value=kind.value=year.value='all';sort.value='updated';changed();});
 for(const [id,delta] of [['paper-prev',-1],['paper-next',1]])$(id).addEventListener('click',()=>{page+=delta;resetHash();update();list.scrollIntoView({block:'start'});});
 window.addEventListener('hashchange',()=>{try{target=decodeURIComponent(location.hash.slice(1));}catch(_){target='';}if(target){input.value='';topic.value=status.value=kind.value=year.value='all';update(true);}});
 document.querySelector('.paper-filter').hidden=false;
 if(target&&entries.some(e=>e.a.id===target)){input.value='';topic.value=status.value=kind.value=year.value='all';}
 update(true);
}
const bibEscape = s => String(s || '').replace(/[\\{}%&#_$]/g, ch => '\\'+ch).replace(/\s+/g,' ').trim();
for (const box of document.querySelectorAll('[data-bibtex]')) {
  const d = box.dataset, fields = [['author',d.authors], ['title',d.title]];
  if (d.year) fields.push(['year',d.year]);
  if (d.kind === 'journal' && d.journal) fields.push(['journal',d.journal]);
  if (d.arxiv && (d.kind === 'arxiv' || d.kind === 'journal')) fields.push(['eprint',d.arxiv],['archivePrefix','arXiv']);
  if (d.kind === 'zenodo') fields.push(['howpublished','Zenodo preprint']);
  if (d.kind === 'hexagon') fields.push(['howpublished','Hexagon preprint' + (d.hexagon ? ' hexagon:' + d.hexagon : '')]);
  if (d.doi) fields.push(['doi',d.doi]);
  if (d.kind === 'local') fields.push(['note','Independent preprint, version '+d.version]);
  fields.push(['url',d.url]);
  const bib = '@'+(d.kind==='journal'?'article':'misc')+'{'+d.id+'-v'+d.version+',\n'+fields.map(([k,v])=>'  '+k+' = {'+bibEscape(v)+'}').join(',\n')+'\n}';
  const pre = box.querySelector('.bibtex'), button = box.querySelector('.copy-bibtex'), status = box.querySelector('.copy-status');
  pre.textContent = bib; pre.hidden = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    button.hidden = false;
    button.addEventListener('click', async () => {try {await navigator.clipboard.writeText(bib); status.textContent=' Copied.';} catch (_) {status.textContent=' Copy manually from the text above.';}});
  }
}
})();
