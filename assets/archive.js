(() => {
'use strict';
const input = document.getElementById('paper-search'), kind = document.getElementById('paper-kind');
const list = document.querySelector('[data-paper-list]');
if (input && kind && list) {
  const articles = [...list.querySelectorAll('article[data-paper-kind]')];
  const normalize = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  const hay = articles.map(a => normalize(a.textContent));
  const update = () => {
    const words = normalize(input.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    articles.forEach((a,i) => { const visible = (kind.value === 'all' || a.dataset.paperKind === kind.value || (a.dataset.paperSources || '').split(/\s+/).includes(kind.value)) && words.every(w => hay[i].includes(w)); a.hidden = !visible; if (visible) count++; });
    document.getElementById('paper-count').textContent = `${count} of ${articles.length} papers`;
    document.getElementById('no-paper-matches').hidden = count !== 0 || articles.length === 0;
  };
  const q = new URLSearchParams(location.search).get('q'); if (q) input.value = q;
  input.addEventListener('input',update); kind.addEventListener('change',update);
  document.querySelector('.paper-filter').hidden = false; update();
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
