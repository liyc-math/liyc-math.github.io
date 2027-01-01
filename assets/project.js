(() => {
  'use strict';
  const root = document.querySelector('.monograph');
  const current = root.dataset.current;
  const id = new URLSearchParams(location.search).get('edition');
  const get = key => document.getElementById(key);
  const message = get('edition-alert');
  if (id && id !== current) {
    const record = [...root.querySelectorAll('.revision')].find(el => el.dataset.edition === id);
    const archive = record?.querySelector('.past-files');
    message.hidden = false;
    if (archive) {
      const prefix = id + '-';
      const files = get('current-files');
      files.replaceChildren(...[...archive.children].map(el => el.cloneNode(true)));
      for (const el of files.querySelectorAll('[id]')) el.id = el.id.slice(prefix.length);
      for (const link of files.querySelectorAll('a[href^="#"]')) link.hash = link.hash.replace('#'+prefix,'#');
      const {title,question} = files.querySelector('.edition-meta').dataset;
      get('project-title').textContent = title;
      document.title = title + ' | Yangcheng Li';
      root.querySelector('.lede').textContent = question;
      root.querySelector('a[href="#volumes"]').hidden = !get('volumes');
      const guide = files.querySelector('.inline-guide');
      get('guide-link').hidden = !guide;
      if (guide) get('guide-link').href = guide.href;
      get('edition-heading').textContent = 'Archived edition';
      message.textContent = 'You are reading an earlier edition. ';
      const back = document.createElement('a');
      back.href = location.pathname + '#edition';
      back.textContent = 'Return to the current edition →';
      message.append(back);
      const nav = root.querySelector('.hero-links a[href="#related"]');
      if (nav) nav.hidden = !get('related');
    } else message.textContent = 'The requested edition could not be found. The current edition is shown below.';
  }
  function reveal() {
    if (location.hash === '#related') {
      const list = get('related')?.querySelector('details');
      if (list) list.open = true;
    }
    if (location.hash === '#history') {
      const item = [...root.querySelectorAll('.revision')].find(el => el.dataset.edition === (id||current));
      if (item) item.open = true;
    }
  }
  reveal();
  addEventListener('hashchange', reveal);
  if (navigator.clipboard?.writeText) for (const btn of document.querySelectorAll('.bib button')) {
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.previousElementSibling.textContent);
        btn.nextElementSibling.textContent = ' Copied.';
      } catch (_) {
        btn.nextElementSibling.textContent = ' Select and copy the citation above.';
      }
    });
  }
})();
