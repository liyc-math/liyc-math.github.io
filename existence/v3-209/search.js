(() => {
 'use strict';
 const {entries, papers, concordance, roman, titles, types}=catalogue;
 const el=id=>document.getElementById(id);
 const query=el('q'), menu=el('kind'), hits=el('matches'), status=el('feedback'), more=el('more');
 const base=document.querySelector('a.primary-link').getAttribute('href').replace(/guide\.pdf$/,'');
 const text=(e,s,cls)=>{ const n=document.createElement(e); if(cls) n.className=cls; n.textContent=s;return n; };
 const paperUrls={"p01":"/papers/a-sharp-normalized-lech-inequality-in-all-dimensions/v1/record.html","p02":"/papers/minimum-geometric-genus-through-very-general-points-on-a-surface/v1/record.html","p03":"/papers/universality-and-sharp-dimension-bounds-for-hamming-weight-sets/v1/record.html","p04":"/papers/a-single-formal-disc-test-for-morphisms-from-seminormalizations/v1/record.html","p05":"/papers/sharp-bounds-for-difunctional-completion-by-reversible-operations/v1/record.html","p06":"/papers/integral-hodge-cokernels-of-one-cycles-on-simple-principally-polarized-abelian-varieties/v1/record.html","p07":"/papers/first-order-recovery-of-successor-closures-on-the-space-of-finite-observations/v1/record.html","p08":"/papers/conditional-minimum-degrees-of-points-on-products-of-curves/v1/record.html","p09":"/papers/full-power-sets-and-definable-tests-over-graphs-of-histories/v1/record.html","p10":"/papers/first-failures-of-the-integral-hodge-conjecture-on-products-of-simple-abelian-varieties/v1/record.html","p11":"/papers/periods-indices-and-splitting-fields-of-torsors-under-simple-jacobians/v1/record.html","p12":"/papers/relative-implication-for-point-spectra-over-the-rational-numbers/v1/record.html","p13":"/papers/stability-in-the-sharp-lech-inequality-and-exact-recursions-for-maximal-multiplicity/v1/record.html","p14":"/papers/stabilization-and-two-asymptotic-laws-for-local-multiplicities-of-polynomial-systems/v1/record.html","p15":"/papers/first-order-truth-from-ordinal-games-with-errors/v1/record.html","p16":"/papers/finite-sets-from-local-boolean-rules-and-exact-tests-for-missing-rows/v1/record.html"};
 const link=(file,p,label)=>{
  if(file==='monograph')return text('span',label); const n=text('a',label); n.href=base+file+'.pdf#page='+p; n.target='_blank'; n.rel='noopener noreferrer';return n; };
 const norm=x=>x.trim().replace(/\s+/g,' ').toLowerCase();
 const keys=entries.map(([n,k,t,i])=>norm([n,k,t,titles[i],i?'volume '+roman[i]:'guide'].join(' ')));
 types.forEach(k=>menu.add(new Option(k,k)));
 const params=new URLSearchParams(location.search);
 query.value=params.get('q')||'';
 if(types.includes(params.get('type')))menu.value=params.get('type');
 let hydrated=false;
 let found=[],end=0;
 function render(){
  const upper=Math.min(end+30,found.length);
  for(;end<upper;end++){
   const [n,k,t,i,p,q]=entries[found[end]];
   const row=text('div','','hit'), id=text('b',n), dest=text('div','','jumpers');
   id.append(text('small',k));
   dest.append(link(i?'volume-'+String(i).padStart(2,'0'):'guide',p,(i?'Vol. '+roman[i]:'Guide')+' · p. '+p),link('monograph',q,'Collected · p. '+q));
   row.append(id,text('span',t||k),dest); hits.append(row);
  }
  more.hidden=end>=found.length;
 }
 function search(){
  if(hydrated && location.protocol!=='file:'){
   const next=new URL(location.href);
   if(query.value.trim())next.searchParams.set('q',query.value.trim());else next.searchParams.delete('q');
   if(menu.value)next.searchParams.set('type',menu.value);else next.searchParams.delete('type');
   next.hash='finder';
   try{history.replaceState(null,'',next)}catch{}
  }
  hydrated=true;
  let q=norm(query.value).replace(/。/g,'.');
  found=[];end=0;hits.replaceChildren();status.replaceChildren();more.hidden=true;
  if(!q&&!menu.value)return;
  if(/^\d+(\.\d+)*$/.test(q)) q='m'+q;
  if(/^p[1-9]$/.test(q))q='p0'+q[1];
  const num=q.match(/^(?:vol(?:ume)?\.?\s*|第\s*)0*(\d{1,2})\s*卷?$/);
  if(num && roman[Number(num[1])])q='volume '+roman[Number(num[1])].toLowerCase();
  const isPaper=Object.prototype.hasOwnProperty.call(papers,q);
  const exact=/^[ms]\d+(\.\d+)*$/.test(q),volume=/^volume [ivx]+$/.test(q);
  entries.forEach(([n,k,t,i],j)=>{
   if(menu.value&&k!==menu.value)return;
   if(isPaper?papers[q].includes(j):exact?n.toLowerCase()===q:volume?('volume '+roman[i]).toLowerCase()===q:keys[j].includes(q))found.push(j);
  });
  status.textContent=found.length?found.length.toLocaleString('en')+(found.length===1?' entry':' entries'):'No entries found. Try another term or select all types.';
  if(isPaper){
   const anchor=text('a','Open paper '+q.toUpperCase());
   anchor.href=paperUrls[q];
   status.append(' · ',anchor,' · Concordance, p. '+concordance[Number(q.slice(1))-1]);
  }
  render();
 }
 query.oninput=search;menu.onchange=search;more.onclick=render;
 el('reset').onclick=()=>{menu.value=query.value='';search();query.focus();};
 document.querySelectorAll('.examples button').forEach(b=>b.onclick=()=>{query.value=b.textContent;menu.value='';search();});
 search();
})();
