(() => {
  'use strict';
  const params=new URLSearchParams(location.search);
  for(const box of document.querySelectorAll('[data-obs-search]')){
    const form=box.querySelector('form'), input=form.querySelector('input'), volume=form.querySelector('select');
    const list=box.querySelector('details'), summary=list.querySelector('summary'), entries=[...list.querySelectorAll('.entry')];
    const normal=s=>s.toLowerCase().trim().replace(/\s+/g,' ');
    const titles=entries.map(el=>normal(el.firstElementChild.textContent));
    const select=()=> {
      const q=normal(input.value).replace(/^(?:§|section\s*|sec\.?\s*|第)\s*/,'').replace(/\s*节$/,'');
      const numeric=/^\d+$/.test(q), words=q.split(' ');
      let hits=0;
      entries.forEach((el,i)=>{
        const match=(!volume.value||el.dataset.vol===volume.value)&&
            (!q||(numeric?Number(el.dataset.num)===Number(q):words.every(word=>titles[i].includes(word))));
        el.hidden=!match;
        if(match)hits++;
      });
      summary.textContent=hits?hits+(hits===1?' section':' sections')+(q||volume.value?' · Matching results':' · Complete list'):'No matches. Try another section, title or volume.';
      list.open=hits>0 && !!(q||volume.value);
    };
    const update=()=>{
      select();
      if(location.protocol!=='file:' && box.id==='sections'){
        const link=new URL(location.href);
        for(const [k,v] of [['q',input.value.trim()],['volume',volume.value]]){
          if(v)link.searchParams.set(k,v);else link.searchParams.delete(k);
        }
        link.hash=box.id;
        try{history.replaceState(null,'',link)}catch{}
      }
    };
    form.addEventListener('submit',event=>{event.preventDefault();update();if(!input.value&&!volume.value)list.open=true});
    input.addEventListener('input',update);
    volume.addEventListener('change',update);
    form.addEventListener('reset',event=>{
      event.preventDefault();input.value='';volume.value='';update();input.focus({preventScroll:true});
    });
    for(const btn of box.querySelectorAll('[data-section]'))btn.addEventListener('click',()=>{
      input.value=btn.dataset.section;volume.value='';update();input.focus({preventScroll:true});
    });
    if(params.has('q')||params.has('volume')){
      input.value=params.get('q')||'';
      const v=(params.get('volume')||'').toUpperCase();
      volume.value=[...volume.options].some(o=>o.value===v)?v:'';
      select();
    }
    const jump=document.getElementById('jump');
    if(jump)jump.addEventListener('click',()=>setTimeout(()=>input.focus({preventScroll:true}),0));
  }
})();
