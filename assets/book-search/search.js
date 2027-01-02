/* Read the existing catalogues as data, without evaluating their scripts.
 * Each source points at one edition. Never substitute pages from a later PDF. */
(function () {
  'use strict';
  const books = [
  {
    "slug": "arithmetic-realizability",
    "name": "Arithmetic Realizability",
    "abbr": "ASR",
    "id": "r000001-dc8398df1d9b",
    "edition": "w001",
    "book": "/arithmetic-realizability/r000001-dc8398df1d9b/monograph.pdf",
    "vols": [
      "/arithmetic-realizability/r000001-dc8398df1d9b/volume-01.pdf",
      "/arithmetic-realizability/r000001-dc8398df1d9b/volume-02.pdf",
      "/arithmetic-realizability/r000001-dc8398df1d9b/volume-03.pdf",
      "/arithmetic-realizability/r000001-dc8398df1d9b/volume-04.pdf",
      "/arithmetic-realizability/r000001-dc8398df1d9b/volume-05.pdf",
      "/arithmetic-realizability/r000001-dc8398df1d9b/volume-06.pdf",
      "/arithmetic-realizability/r000001-dc8398df1d9b/volume-07.pdf"
    ],
    "guide": "/arithmetic-realizability/r000001-dc8398df1d9b/guide.pdf",
    "overview": "/arithmetic-realizability/r000001-dc8398df1d9b/overview.pdf",
    "src": "/arithmetic-realizability/w001/catalogue.js"
  },
  {
    "slug": "compatibility",
    "name": "Compatibility Theory",
    "abbr": "CT",
    "id": "r000001-8f03010a9546",
    "edition": "w001",
    "book": "/compatibility/w001/monograph.pdf",
    "vols": [
      "/compatibility/w001/volume-01.pdf",
      "/compatibility/w001/volume-02.pdf",
      "/compatibility/w001/volume-03.pdf",
      "/compatibility/w001/volume-04.pdf",
      "/compatibility/w001/volume-05.pdf",
      "/compatibility/w001/volume-06.pdf",
      "/compatibility/w001/volume-07.pdf",
      "/compatibility/w001/volume-08.pdf"
    ],
    "guide": "/compatibility/w001/guide.pdf",
    "overview": "/compatibility/w001/overview.pdf",
    "src": "/compatibility/r000001-8f03010a9546/catalogue.js"
  },
  {
    "slug": "existence",
    "name": "Relative Existence",
    "abbr": "EM",
    "id": "r000001-b1674e477ab2",
    "edition": "v3.209",
    "book": "https://github.com/liyc-math/liyc-math.github.io/releases/download/existence-v3.209/monograph.pdf",
    "vols": [
      "/existence/r000001-b1674e477ab2/volume-01.pdf",
      "/existence/r000001-b1674e477ab2/volume-02.pdf",
      "/existence/r000001-b1674e477ab2/volume-03.pdf",
      "/existence/r000001-b1674e477ab2/volume-04.pdf",
      "/existence/r000001-b1674e477ab2/volume-05.pdf",
      "/existence/r000001-b1674e477ab2/volume-06.pdf",
      "/existence/r000001-b1674e477ab2/volume-07.pdf",
      "/existence/r000001-b1674e477ab2/volume-08.pdf",
      "/existence/r000001-b1674e477ab2/volume-09.pdf",
      "/existence/r000001-b1674e477ab2/volume-10.pdf",
      "/existence/r000001-b1674e477ab2/volume-11.pdf",
      "/existence/r000001-b1674e477ab2/volume-12.pdf"
    ],
    "guide": "/existence/r000001-b1674e477ab2/guide.pdf",
    "overview": "/existence/r000001-b1674e477ab2/overview.pdf",
    "src": "/existence/v3-209/catalogue.js"
  },
  {
    "slug": "observation",
    "name": "Observation and Reconstruction",
    "abbr": "OR",
    "id": "r000001-1e069c2d6bba",
    "edition": "v54",
    "book": "/observation/r000001-1e069c2d6bba/monograph.pdf",
    "vols": [
      "/observation/r000001-1e069c2d6bba/volume-01.pdf",
      "/observation/r000001-1e069c2d6bba/volume-02.pdf",
      "/observation/r000001-1e069c2d6bba/volume-03.pdf",
      "/observation/r000001-1e069c2d6bba/volume-04.pdf",
      "/observation/r000001-1e069c2d6bba/volume-05.pdf",
      "/observation/r000001-1e069c2d6bba/volume-06.pdf",
      "/observation/r000001-1e069c2d6bba/volume-07.pdf",
      "/observation/r000001-1e069c2d6bba/volume-08.pdf",
      "/observation/r000001-1e069c2d6bba/volume-09.pdf"
    ],
    "guide": "/observation/r000001-1e069c2d6bba/guide.pdf",
    "overview": "/observation/r000001-1e069c2d6bba/overview.pdf",
    "src": "/assets/book-search/observation.json"
  },
  {
    "slug": "qtt",
    "name": "Quantitative Transfer",
    "abbr": "QTT",
    "id": "r000001-02409409c52f",
    "edition": "v0.157",
    "book": "/qtt/r000001-02409409c52f/monograph.pdf",
    "vols": [
      "/qtt/r000001-02409409c52f/volume-01.pdf",
      "/qtt/r000001-02409409c52f/volume-02.pdf",
      "/qtt/r000001-02409409c52f/volume-03.pdf",
      "/qtt/r000001-02409409c52f/volume-04.pdf",
      "/qtt/r000001-02409409c52f/volume-05.pdf",
      "/qtt/r000001-02409409c52f/volume-06.pdf",
      "/qtt/r000001-02409409c52f/volume-07.pdf"
    ],
    "guide": "/qtt/r000001-02409409c52f/guide.pdf",
    "overview": "/qtt/r000001-02409409c52f/overview.pdf",
    "src": "/qtt/r000001-02409409c52f/catalogue.js"
  },
  {
    "slug": "quantum-reconstruction",
    "name": "Quantum Reconstruction",
    "abbr": "QR",
    "id": "r000001-be05fb3540ee",
    "edition": "v137",
    "book": "/quantum-reconstruction/r000001-be05fb3540ee/monograph.pdf",
    "vols": [
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-01.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-02.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-03.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-04.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-05.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-06.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-07.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-08.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-09.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-10.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-11.pdf",
      "/quantum-reconstruction/r000001-be05fb3540ee/volume-12.pdf"
    ],
    "guide": "/quantum-reconstruction/r000001-be05fb3540ee/guide.pdf",
    "overview": "/quantum-reconstruction/r000001-be05fb3540ee/overview.pdf",
    "src": "/assets/book-search/quantum-reconstruction.json"
  },
  {
    "slug": "scmm",
    "name": "Structural Complexity",
    "abbr": "SCMM",
    "id": "r000001-587b33a0eca2",
    "edition": "w001",
    "book": "/scmm/v1-152/monograph.pdf",
    "vols": [
      "/scmm/v1-152/volume-01.pdf",
      "/scmm/v1-152/volume-02.pdf",
      "/scmm/v1-152/volume-03.pdf",
      "/scmm/v1-152/volume-04.pdf",
      "/scmm/v1-152/volume-05.pdf",
      "/scmm/v1-152/volume-06.pdf",
      "/scmm/v1-152/volume-07.pdf",
      "/scmm/v1-152/volume-08.pdf",
      "/scmm/v1-152/volume-09.pdf"
    ],
    "guide": "/scmm/v1-152/guide.pdf",
    "overview": "/scmm/v1-152/overview.pdf",
    "src": "/scmm/r000001-587b33a0eca2/catalogue.js"
  },
  {
    "slug": "structural-dependency",
    "name": "Structural Dependency",
    "abbr": "SDT",
    "id": "r000001-d7f7c4f3b555",
    "edition": "v1.144",
    "book": "/structural-dependency/r000001-d7f7c4f3b555/monograph.pdf",
    "vols": [
      "/structural-dependency/r000001-d7f7c4f3b555/volume-01.pdf",
      "/structural-dependency/r000001-d7f7c4f3b555/volume-02.pdf",
      "/structural-dependency/r000001-d7f7c4f3b555/volume-03.pdf",
      "/structural-dependency/r000001-d7f7c4f3b555/volume-04.pdf",
      "/structural-dependency/r000001-d7f7c4f3b555/volume-05.pdf",
      "/structural-dependency/r000001-d7f7c4f3b555/volume-06.pdf",
      "/structural-dependency/r000001-d7f7c4f3b555/volume-07.pdf",
      "/structural-dependency/r000001-d7f7c4f3b555/volume-08.pdf"
    ],
    "guide": "/structural-dependency/r000001-d7f7c4f3b555/guide.pdf",
    "overview": "/structural-dependency/r000001-d7f7c4f3b555/overview.pdf",
    "src": "/structural-dependency/r000001-d7f7c4f3b555/catalogue.js"
  },
  {
    "slug": "structural-generation",
    "name": "Structural Generation",
    "abbr": "SGT",
    "id": "r000001-01fa86c13317",
    "edition": "w001",
    "book": "/structural-generation/w001/monograph.pdf",
    "vols": [
      "/structural-generation/w001/volume-01.pdf",
      "/structural-generation/w001/volume-02.pdf",
      "/structural-generation/w001/volume-03.pdf",
      "/structural-generation/w001/volume-04.pdf",
      "/structural-generation/w001/volume-05.pdf",
      "/structural-generation/w001/volume-06.pdf",
      "/structural-generation/w001/volume-07.pdf",
      "/structural-generation/w001/volume-08.pdf"
    ],
    "guide": "/structural-generation/w001/guide.pdf",
    "overview": "/structural-generation/w001/overview.pdf",
    "src": "/structural-generation/r000001-01fa86c13317/catalogue.js"
  },
  {
    "slug": "unification",
    "name": "Relational Dynamics",
    "abbr": "RD",
    "id": "r000002-748e90a97e21",
    "edition": "w002",
    "book": "https://github.com/liyc-math/liyc-math.github.io/releases/download/w002/monograph.pdf",
    "vols": [
      "/unification/r000002-748e90a97e21/volume-01.pdf",
      "/unification/r000002-748e90a97e21/volume-02.pdf",
      "/unification/r000002-748e90a97e21/volume-03.pdf",
      "/unification/r000002-748e90a97e21/volume-04.pdf",
      "/unification/r000002-748e90a97e21/volume-05.pdf",
      "/unification/r000002-748e90a97e21/volume-06.pdf",
      "/unification/r000002-748e90a97e21/volume-07.pdf",
      "/unification/r000002-748e90a97e21/volume-08.pdf",
      "/unification/r000002-748e90a97e21/volume-09.pdf",
      "/unification/r000002-748e90a97e21/volume-10.pdf",
      "/unification/r000002-748e90a97e21/volume-11.pdf",
      "/unification/r000002-748e90a97e21/volume-12.pdf",
      "/unification/r000002-748e90a97e21/volume-13.pdf",
      "/unification/r000002-748e90a97e21/volume-14.pdf"
    ],
    "guide": "/unification/r000002-748e90a97e21/guide.pdf",
    "overview": "/unification/r000002-748e90a97e21/overview.pdf",
    "src": "/unification/r000002-748e90a97e21/index.html"
  }
];
  const kinds = ('Chapter Section Subsection Theorem Lemma Proposition Corollary Definition Problem Question Equation Example ' +
    'Abstract Appendix Argument Counterexample Criterion Discussion Earlier Front Guide Heading Input Navigation Note Overview ' +
    'Paper Reference Remark Residual Result Statement Study Subject Subsubsection Volume').split(' ');
  const aliases = {
    thm:'Theorem',lem:'Lemma',prop:'Proposition',cor:'Corollary',def:'Definition',prob:'Problem',eq:'Equation',
    ch:'Chapter',sec:'Section',ex:'Example',vol:'Volume', '定理':'Theorem','引理':'Lemma','命题':'Proposition',
    '推论':'Corollary','定义':'Definition','问题':'Problem','章节':'Chapter','章':'Chapter','节':'Section'
  };
  const roman = ['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'];
  const cache = new Map();
  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = 'bs-' + cls;
    if (text) n.textContent = text;
    return n;
  }
  function link(label, href) {
    const a = node('a','',label);
    a.href = href;
    return a;
  }
  function button(label, click, cls) {
    const b = node('button',cls,label);
    b.type = 'button';
    b.addEventListener('click', click);
    return b;
  }
  function normalize(text) {
    return String(text || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[’']/g,'').replace(/[-–—_·,:;!?(){}\[\]"“”\s]+/g,' ').trim().replace(/\.$/,'');
  }
  function parseIndex(book, text) {
    const s = book.slug;
    if (s === 'unification') {
      const marker = 'const {entries,offsets,printed,lengths}=';
      const start = text.indexOf(marker);
      if (start < 0) throw Error('Missing catalogue');
      const data = JSON.parse(text.slice(start+marker.length).split('\n',1)[0].trim().replace(/;$/,''));
      return data.entries.map(([volume,volumePage,k,number,title,unit,alias]) => ({
        kind:k==='openquestion'?'Question':k[0].toUpperCase()+k.slice(1), number,title,
        page:data.offsets[volume-1]+volumePage,volume,volumePage,
        keywords:[unit,alias].filter(Boolean).join(' '), overviewPage:k==='overview'?volumePage-2:null
      }));
    }
    if (book.src.endsWith('.json')) return JSON.parse(text);
    const data = JSON.parse(text.slice(text.indexOf('=')+1).trim().replace(/;$/,''));
    if (s === 'existence') return data.entries.map(([number,kind,title,volume,volumePage,page]) =>
      ({number,kind,title,volume,volumePage,page,guidePage:volume?null:volumePage}));
    if (s === 'arithmetic-realizability') return data.map(([kind,number,title,page,volume,volumePage]) =>
      ({number,kind,title,page,volume,volumePage}));
    return data;
  }
  function load(book) {
    if (!cache.has(book)) {
      cache.set(book, fetch(book.src).then(res => {
        if (!res.ok) throw Error(res.status);
        return res.text();
      }).then(text => {
        const rows = parseIndex(book,text);
        if (!Array.isArray(rows) || !rows.length) throw Error('Empty catalogue');
        return rows.map(r => {
          r.book = book;
          r.id = normalize(r.number).replace(/\s/g,'');
          r.name = normalize(r.title);
          r.terms = normalize([r.keywords,r.chapter,r.section].filter(Boolean).join(' '));
          return r;
        });
      }).catch(e => {cache.delete(book); throw e;}));
    }
    return cache.get(book);
  }
  function terms(query) {
    const words = normalize(query.replace(/§\s*/g,'sec ').replace(/(定理|引理|命题|推论|定义|问题|章节|章|节)/g,'$1 ')).split(' ').filter(Boolean);
    const first = (words[0] || '').replace(/\.$/,'');
    const kind = kinds.find(k=>k.toLowerCase()===first) || (Object.prototype.hasOwnProperty.call(aliases,first) ? aliases[first] : '');
    if (kind) words.shift();
    let id = '';
    if (words[0] && /\d/.test(words[0]) && /^[a-z\d./]+$/.test(words[0])) {
      id = words.shift().replace(/\.$/,'');
      if (/^s\d+$/.test(id) && /^(p)?\d+$/.test(words[0] || '')) id += words.shift();
    }
    return {kind,id,words,phrase:words.join(' '),section:first==='sec'};
  }
  function rank(r, q) {
    if (q.kind && r.kind!==q.kind && !(q.section && /^(Subsection|Subsubsection)$/.test(r.kind))) return -1;
    if (q.id && r.id!==q.id && !(r.kind==='Problem' && q.kind && r.id==='p'+q.id)) return -1;
    if (!q.phrase) return 0;
    if (r.name===q.phrase || r.id===q.phrase) return 0;
    if (r.name.startsWith(q.phrase)) return 1;
    if (r.name.includes(q.phrase)) return 2;
    if (q.words.every(w => r.name.includes(w))) return 3;
    return q.words.every(w=>r.name.includes(w)||r.terms.includes(w)) ? 4 : -1;
  }
  function item(r) {
    const b = r.book;
    const li = node('li','item');
    const origin = node('div','label');
    origin.append(link(b.name+' · '+b.edition,'/'+b.slug+'.html?edition='+encodeURIComponent(b.id)+'#edition'));
    const heading = node('h3');
    const name = [r.kind,r.number].filter(Boolean).join(' ');
    heading.append(node('span','num',name));
    if (r.title && r.title!==name) heading.append(' · '+r.title);
    const links = node('div','links');
    function pdf(caption, url, page) {
      if (!url || !(page>0)) return;
      const download = url.includes('/releases/download/');
      const a = link(caption+' p. '+page+(download?' ↓':''),url+'#page='+page);
      a.target='_blank';
      a.rel='noopener';
      a.title=download?'Download the PDF and go to page '+page:'Open PDF page '+page+' in a new tab';
      links.append(a);
    }
    pdf('Book',b.book,r.page);
    pdf('Vol. '+(roman[r.volume]||r.volume),b.vols[r.volume-1],r.volumePage);
    pdf('Proof',b.book,r.proof);
    pdf('Volume proof',b.vols[r.volume-1],r.volumeProof);
    pdf('Guide',b.guide,r.guidePage);
    pdf('Overview',b.overview,r.overviewPage);
    li.append(origin,heading,links);
    return li;
  }
  function init(root) {
    if (root.dataset.ready) return;
    root.dataset.ready='1';
    const locked = books.find(b=>b.slug===root.dataset.bookSearch);
    const params = new URLSearchParams(locked?'':location.search);
    const path = '/search.html';
    if (locked) {
      const panel = root.closest('[data-current]');
      const selected = new URLSearchParams(location.search).get('edition') || (panel && panel.dataset.current);
      if (selected && selected!==locked.id) {
        root.replaceChildren(link('Search the '+locked.edition+' edition',path+'?project='+locked.slug));
        return;
      }
    }
    root.replaceChildren();
    const form=node('form','form');
    form.setAttribute('role','search');
    form.setAttribute('aria-label','Search the books');
    const input=node('input');
    input.type='search';
    input.autocomplete='off';
    input.maxLength=180;
    input.placeholder=locked?(locked.slug==='observation'?'e.g. Theorem 10.1':'e.g. Theorem 1.2'):'e.g. SCMM Theorem 225.1';
    input.value=(params.get('q')||'').slice(0,180);
    const label=node('label','query','Search by number, title or keyword');
    label.append(input);
    form.append(label);
    const project=node('select'),volume=node('select'),type=node('select');
    function field(el, title, cls) {
      const l=node('label',cls,title);
      l.append(el);
      form.append(l);
    }
    project.add(new Option('All projects',''));
    books.forEach(b=>project.add(new Option(b.abbr+' · '+b.name+' · '+b.edition,b.slug)));
    project.value=locked?locked.slug:params.get('project')||'';
    if (!project.value) project.selectedIndex=0;
    const full=link('Search all projects',path);
    if (!locked) field(project,'Project','project');
    else {
      form.classList.add('bs-local');
      const top=node('div','top');
      top.append(node('h2','','Search this book · '+locked.edition),full);
      root.append(top);
    }
    function selection() {return books.filter(b=>!project.value||project.value===b.slug);}
    function volumes() {
      volume.replaceChildren(new Option('All volumes',''));
      const max=Math.max(...selection().map(b=>b.vols.length));
      for(let i=1;i<=max;i++) volume.add(new Option('Vol. '+(roman[i]||i),i));
    }
    volumes();
    volume.value=params.get('volume')||'';
    if(!volume.value) volume.selectedIndex=0;
    field(volume,'Volume','volume');
    type.add(new Option('All entries',''));
    kinds.forEach(k=>type.add(new Option(k,k)));
    type.value=kinds.find(k=>k.toLowerCase()===(params.get('type')||'').toLowerCase())||'';
    field(type,'Entry type','type');
    const examples=node('div','examples');
    function choices() {
      examples.replaceChildren('Try');
      const samples={
        'quantum-reconstruction':['Theorem 1.2','Chapter I/01','purification'],
        observation:['Theorem 10.1','Problem P1','observation kernels'],
        unification:['S10 P784','Theorem 10.1','curvature'],
        existence:['S64.414','Section M1','local'],
        'arithmetic-realizability':['Theorem 4.1','Chapter I.1','spectra'],
        scmm:['Theorem 225.1','Lemma','proof'],
        'structural-generation':['Theorem 291.1','Chapter I.1','generator'],
        qtt:['Theorem I.2.3','Corollary','transfer'],
        compatibility:['Proposition 2.1','Chapter I.2','compatibility'],
        'structural-dependency':['Chapter II.1','Theorem','implication']
      };
      const options=samples[project.value]||['Theorem 225.1','S10 P784','S64.414','reconstruction'];
      options.forEach(x=>examples.append(button(x,()=>{
        input.value=x;volume.value=type.value='';refresh();
      })));
    }
    choices();
    form.append(examples);
    const tools=node('div','tools'),status=node('span','status');
    status.setAttribute('role','status');
    const note=node('div','notice'),alert=node('div','alert'),results=node('ol','list');
    const next=button('Show more',()=>display(true),'next');
    const copy=button('Copy search link',async()=>{
      const href=address(true);
      try {
        await navigator.clipboard.writeText(href);
        copy.textContent='Copied';
        setTimeout(()=>copy.textContent='Copy search link',1800);
      } catch(e) {window.prompt('Copy this search link',href);}
    });
    tools.append(status,button('Reset',()=>{
      input.value=type.value='';
      if (!locked) project.value='';
      volumes();choices();refresh();input.focus();
    }),copy);
    root.append(form,tools,alert,note,results,next);
    function address(scoped) {
      const url=new URL(path,location.href);
      if(scoped && project.value) url.searchParams.set('project',project.value);
      if(scoped && volume.value) url.searchParams.set('volume',volume.value);
      if(type.value) url.searchParams.set('type',type.value);
      if(input.value.trim()) url.searchParams.set('q',input.value.trim());
      return url.href;
    }
    let run=0,timer,matches=[],shown=0;
    function display(append) {
      const end=Math.min(shown+12,matches.length);
      const first=shown;
      while(shown<end) results.append(item(matches[shown++]));
      next.hidden=shown>=matches.length;
      next.textContent='Show '+Math.min(12,matches.length-shown)+' more';
      status.textContent=matches.length?'Showing '+shown.toLocaleString('en-US')+' of '+matches.length.toLocaleString('en-US')+' '+(matches.length===1?'entry':'entries'):'No matches in the selected scope.';
      if(append) {
        results.children[first].querySelector('a').focus({preventScroll:true});
        results.children[first].scrollIntoView({block:'nearest'});
      }
      note.hidden=!results.querySelector('a[href*="/releases/download/"]');
      note.textContent='↓ opens a download. Use the PDF page number shown if your viewer opens on the first page.';
    }
    function refresh(delay) {
      clearTimeout(timer);
      const token=++run;
      const search=address(true);
      if(!locked && /^https?:$/.test(location.protocol) && location.href!==search) {
        try { history.replaceState(null,'',search); } catch(e) { /* A sandboxed preview may restrict navigation. */ }
      }
      full.href=address(false);
      shown=0;matches=[];
      results.replaceChildren();
      note.hidden=alert.hidden=next.hidden=true;
      if(!input.value.trim()&&!type.value&&!volume.value){
        status.textContent='Enter a query or choose a volume or entry type to browse.';
        return;
      }
      status.textContent='Searching…';
      timer=setTimeout(async()=>{
        const query=input.value.trim();
        let scope=selection();
        const prefix=scope.find(b=>query.toUpperCase().startsWith(b.abbr+' '));
        if(prefix) scope=[prefix];
        const q=terms(prefix?query.slice(prefix.abbr.length+1):query);
        const data=await Promise.all(scope.map(b=>load(b).catch(()=>null)));
        if(token!==run) return;
        const failed=scope.filter((b,i)=>!data[i]);
        if(failed.length) {
          alert.hidden=false;
          alert.replaceChildren('Could not load '+failed.map(b=>b.name).join(', ')+'. ',button('Retry',()=>refresh()));
        }
        if(failed.length===scope.length) {
          status.textContent='Index unavailable.';
          return;
        }
        const bins=[[],[],[],[],[]];
        data.forEach(rows=>{
          if(!rows) return;
          for(const row of rows) {
            if(volume.value && +row.volume!==+volume.value) continue;
            if(type.value && type.value!==row.kind) continue;
            const score=rank(row,q);
            if(score>=0) bins[score].push(row);
          }
        });
        matches=bins.flat();
        display(false);
      },delay||0);
    }
    form.addEventListener('submit',e=>{e.preventDefault();refresh();});
    input.addEventListener('input',()=>refresh(220));
    project.addEventListener('change',()=>{volumes();choices();refresh();});
    [volume,type].forEach(el=>el.addEventListener('change',()=>refresh()));
    refresh();
  }
  document.querySelectorAll('[data-book-search]').forEach(init);
})();
