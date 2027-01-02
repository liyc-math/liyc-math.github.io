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
 const project=$('paper-project');
 const aliases=new Map([...project.options].filter(o=>o.dataset.code).map(o=>[o.dataset.code.toLowerCase(),o.value]));
 const input=$('paper-search'), topic=$('paper-topic'), status=$('paper-status'), kind=$('paper-kind'), year=$('paper-year'), sort=$('paper-sort');
 const data=$('series-data'), mapped=new Map(), collections=[];
 try{
   const spec=JSON.parse(data?.textContent||'{}');
   if(spec.schema!==1)throw Error('Missing series');
   for(const area of spec.areas){
     if(!area.name_en)throw Error('Missing area');
     const group={name:area.name_en,overview:area.overview,items:[]};
     for(const s of area.series){
       if(!s.name_en||!s.intro_en||!Array.isArray(s.reading))throw Error('Invalid series');
       group.items.push({theme:s.theme,title:s.name_en,intro:s.intro_en,ids:s.reading});
       for(const id of s.reading)mapped.set(id,{area:area.name_en,series:s.name_en});
     }
     for(const id of area.independent)mapped.set(id,{area:area.name_en});
     if(area.independent.length)group.items.push({theme:area.series.length?"Other papers":"",title:"",ids:area.independent,individual:true});
     collections.push(group);
   }
 // Per-version assignments override the original reading lists without rewriting them.
 const assigned=[...list.querySelectorAll('article[data-research-area]')].filter(a=>a.dataset.researchArea);
 const changedIds=new Set(assigned.map(a=>a.id));
 for(const a of assigned)mapped.delete(a.id);
 const sorted=assigned.sort((a,b)=>(a.dataset.paperUpdated||'').localeCompare(b.dataset.paperUpdated||'')||a.id.localeCompare(b.id));
 for(const area of spec.areas){
   const group=collections.find(g=>g.name===area.name_en);
   const local=sorted.filter(a=>a.dataset.researchArea===area.id);
   const valid=new Set(area.series.map(s=>s.id));
   for(const [i,s] of area.series.entries()){
     const ids=group.items[i].ids;
     group.items[i].ids=ids.filter(id=>!changedIds.has(id)||local.some(a=>a.id===id&&a.dataset.researchSeries===s.id));
     for(const a of local.filter(a=>a.dataset.researchSeries===s.id)){
       if(!ids.includes(a.id))group.items[i].ids.push(a.id);
       mapped.set(a.id,{area:area.name_en,series:s.name_en});
     }
   }
   let other=group.items.find(s=>s.individual);
   if(!other){other={theme:area.series.length?'Other papers':'',title:'',ids:[],individual:true};group.items.push(other);}
   other.ids=other.ids.filter(id=>!changedIds.has(id));
   for(const a of local.filter(a=>!valid.has(a.dataset.researchSeries))){
     other.ids.push(a.id);mapped.set(a.id,{area:area.name_en});
   }
 }
 }catch(_){mapped.clear();collections.length=0;}
 const articles=[...list.querySelectorAll('article[data-paper-kind]')];
 const entries=articles.map((a,i)=>{
  const d=a.dataset, explicit=(d.paperTopics||'').split('|').map(x=>x.trim()).filter(Boolean);
  const msc=(d.paperMsc||'').match(/\b\d{2}(?=[A-Z-])/gi)||[];
  const clues=[d.paperTitle,d.paperKeywords].join(' ');
  const inferred=categories.filter(([,rx,codes])=>rx.test(clues)||msc.some(x=>codes.includes(x))).map(([name])=>name);
  const known=mapped.get(a.id);const topics=known?[known.area]:explicit.length?explicit:inferred.length?inferred:['Unclassified'];
  const line=a.querySelector('[data-category-line]');
  if(line){line.textContent=known?known.area:(explicit.length?'':inferred.length?'Suggested: ':'')+topics.join(' · ');line.hidden=false;}
  const publication=d.paperPublished||'', first=d.paperFirst||'', updated=d.paperUpdated||'';
  // Only independent manuscripts may fall back to first archive date for publication sorting.
  const date=publication||(d.paperKind==='local'?first:'');
  const sources=new Set([d.paperKind,...(d.paperSources||'').split(/\s+/)]);
  const groups=new Set([...a.querySelectorAll('[data-project-id]')].map(n=>n.dataset.projectId));
  if(a.querySelector('[data-survey]'))groups.add('surveys');
  return {a,i,topics,groups,updated,date,year:(publication||first).slice(0,4),sources,title:cleanTitle(d.paperTitle),kind:d.paperKind,hay:normal([a.textContent,d.paperMsc,topics.join(' ')].join(' '))};
 });
 const option=(el,value,label=value)=>{const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o);};
 const topics=[...new Set(entries.flatMap(e=>e.topics))];
 for(const t of [...categories.map(c=>c[0]).filter(t=>topics.includes(t)),...topics.filter(t=>!categories.some(c=>c[0]===t)).sort()])option(topic,t);
 for(const y of [...new Set(entries.map(e=>e.year).filter(Boolean))].sort().reverse())option(year,y);
 const params=new URLSearchParams(location.search);input.value=params.get('q')||'';
 for(const [el,key] of [[project,'project'],[topic,'topic'],[status,'status'],[kind,'source'],[year,'year'],[sort,'sort']])if([...el.options].some(o=>o.value===params.get(key)))el.value=params.get(key);
 let page=1, pageSize=15, target='';try{target=decodeURIComponent(location.hash.slice(1));}catch(_){}
 const update=(focusHash=false)=>{
  const words=normal(input.value).trim().split(/\s+/).filter(Boolean);
  const matches=entries.filter(e=>(project.value==='all'||e.groups.has(project.value))&&(topic.value==='all'||e.topics.includes(topic.value))&&(status.value==='all'||(status.value==='journal'?e.kind==='journal':e.kind!=='journal'))&&(kind.value==='all'||e.sources.has(kind.value))&&(year.value==='all'||e.year===year.value)&&words.every(w=>aliases.has(w)&&(w!=='or'||words.length===1||input.value.startsWith('OR '))?e.groups.has(aliases.get(w)):e.hay.includes(w)));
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
 const changed=()=>{
  page=1;target='';
  const p=new URLSearchParams(location.search);
  for(const [k,v] of [['q',input.value.trim()],['project',project.value],['status',status.value],['source',kind.value],['year',year.value],['sort',sort.value],['topic',topic.value]]){
   if(v&&!(k==='sort'&&v==='updated')&&!(k!=='q'&&v==='all'))p.set(k,v);else p.delete(k);
  }
  history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:''));
  update();
 };
 input.addEventListener('input',changed);for(const el of [project,topic,status,kind,year,sort])el.addEventListener('change',changed);
 $('paper-reset').addEventListener('click',()=>{input.value='';project.value=topic.value=status.value=kind.value=year.value='all';sort.value='updated';changed();});
 for(const [id,delta] of [['paper-prev',-1],['paper-next',1]])$(id).addEventListener('click',()=>{page+=delta;resetHash();update();list.scrollIntoView({block:'start'});});
 window.addEventListener('hashchange',()=>{try{target=decodeURIComponent(location.hash.slice(1));}catch(_){target='';}if(target&&entries.some(e=>e.a.id===target)){input.value='';project.value=topic.value=status.value=kind.value=year.value='all';update(true);}});
 input.closest('.paper-filter').hidden=false;
 if(target&&entries.some(e=>e.a.id===target)){input.value='';project.value=topic.value=status.value=kind.value=year.value='all';}
 update(true);
 if(collections.length&&$('views')){
  const byId=new Map(entries.map(e=>[e.a.id,e]));
  const panes=[$('all-pane'),$('series-pane')],tabs=[...document.querySelectorAll('.v9-tabs a')];
  const search=$('series-search'),groups=$('series-groups');
  const make=(parent,tag,text,cls)=>{
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(text)el.textContent=text;parent.append(el);return el;
  };
  const sections=[],pane=$('series-pane');
  let previous=null;
  const back=page=>{
    const a=make(page,'a','Back to Research Series','area-return');
    a.href='#series';
  };
  for(const group of collections){
    const box=make(groups,'a','','area-row'),summary=box;
    const hash='#series/'+normal(group.name).replace(/[^a-z0-9]+/g,'-');
    box.href=hash;
    const page=make(pane,'section','','area-page');
    page.hidden=true;
    back(page);
    const heading=make(page,'h2',group.name);
    heading.tabIndex=-1;
    make(summary,'span',group.name);
    const count=make(summary,'span','','meta');
    const intro=make(page,'p',group.overview);
    const blocks=new Map();
    for(const s of group.items){
      const theme=s.theme||'';
      for(const id of s.ids){
        const e=byId.get(id);if(!e)continue;
        if(!blocks.has(theme)){
          const section=make(page,'section');
          if(theme)make(section,'h3',theme);
          blocks.set(theme,{section,ol:make(section,'ul'),rows:[]});
        }
        const block=blocks.get(theme),li=make(block.ol,'li');
        const link=make(li,'a',e.title.replace(/\\\\and /g,' and '),'math-content');
        link.href=e.a.querySelector('h3 a')?.getAttribute('href')||'#'+e.a.id;
        block.rows.push({li,hay:normal([group.name,theme,s.title,e.title].join(' '))});
      }
    }
    if(!blocks.size){box.remove();continue;}
    const links=new Map();
    for(const id of group.items.flatMap(s=>s.ids)){
      for(const l of byId.get(id)?.a.querySelectorAll('.project-paper a')||[])links.set(l.getAttribute('href'),l.textContent);
    }
    if(links.size){
      const aside=document.createElement('div');aside.className='links project-lines';
      for(const [path,label] of links) make(aside,'a',label).href=path;
      intro.after(aside);
    }
    back(page);
    const rec={box,count,blocks,page,hash,heading,intro,overview:group.overview,y:0};
    box.addEventListener('click',()=>{rec.y=window.scrollY;});
    sections.push(rec);
  }
  const narrow=()=>{
    const words=normal(search.value).trim().split(/\s+/).filter(Boolean);
    let total=0,n=0;
    for(const {box,count,blocks} of sections){
      let num=0;
      for(const {section,rows} of blocks.values()){
        let visible=0;
        for(const {li,hay} of rows){
          li.hidden=!words.every(w=>hay.includes(w));
          if(!li.hidden)visible++;
        }
        num+=visible;section.hidden=!visible;
      }
      count.textContent=num+(num===1?' paper':' papers');
      box.hidden=num===0;
      if(num)n++;total+=num;
    }
    $('series-count').textContent=total?n+(n===1?' research area':' research areas')+' · '+total+(total===1?' paper':' papers'):'No matching papers.';
  };
  search.oninput=narrow;narrow();
  const switchView=()=>{
    const current=sections.find(s=>s.hash===location.hash);
    const tab=current||location.hash==='#series'?1:0;
    groups.hidden=!!current;pane.querySelector('.series-toolbar').hidden=!!current;
    for(const s of sections)s.page.hidden=s!==current;
    document.querySelector('.page-intro').hidden=!!current;
    document.querySelector('.v9-tabs').hidden=!!current;
    panes.forEach((el,i)=>{el.hidden=i!==tab;tabs[i].removeAttribute('aria-current');});
    tabs[tab].setAttribute('aria-current','page');
    if(current){
      current.intro.textContent=current.overview;
      if(search.value.trim())current.intro.textContent+=' Showing results for “'+search.value.trim()+'”.';
      current.heading.focus({preventScroll:true});
      window.scrollTo(0,0);
    }else if(tab&&previous){
      const old=previous;
      old.box.focus({preventScroll:true});
      requestAnimationFrame(()=>{
        if(location.hash!=='#series')return;
        window.scrollTo(0,old.y);
        const r=old.box.getBoundingClientRect();
        if(r.top<0||r.bottom>innerHeight)old.box.scrollIntoView({block:'center'});
      });
    }else if(tab||location.hash==='#all')window.scrollTo(0,0);
    previous=current;
  };
  $('views').hidden=false;
  window.addEventListener('hashchange',switchView);
  switchView();
 }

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
