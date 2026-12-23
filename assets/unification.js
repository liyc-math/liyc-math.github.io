/*
 * Optional enhancement for /unification.html?edition=r000001-abcdef012345.
 * Each history entry already contains its working links and escaped text.
 * This script selects an entry by ID. It never fetches a URL from the query.
 */
(() => {
  'use strict';

  const requested = new URLSearchParams(location.search).get('edition');
  const entries = Array.from(document.querySelectorAll('#history details[data-edition]'));
  const versions = new Map();
  for (const entry of entries) {
    const id = entry.dataset.edition;
    if (!/^r\d{6}-[a-f0-9]{12}$/.test(id)) continue;
    versions.set(id, entry);
    const link = entry.querySelector('.edition-link');
    link.href = '?edition=' + encodeURIComponent(id) + '#edition';
    link.hidden = false;
  }
  if (!requested) return;
  const selected = versions.get(requested);
  if (!selected) {
    const notice = document.getElementById('edition-alert');
    notice.textContent = 'The requested edition could not be found. The current edition is shown below.';
    notice.hidden = false;
    return;
  }
  if (selected === entries[0]) return;

  // Keep the contents and all file actions tied to the same snapshot.
  const files = new Map();
  for (const link of selected.querySelectorAll('[data-archive-file]')) {
    const key = link.dataset.archiveFile;
    const raw = link.getAttribute('href');
    const local = /^\/unification\/r\d{6}-[a-f0-9]{12}\/(?:guide\.(?:pdf|docx|md|txt)|(?:overview|monograph|volume-\d{2})\.pdf)$/.test(raw);
    if (!local) {
      try {
        const target = new URL(raw);
        if (target.protocol !== 'https:' || target.username || target.password) continue;
      } catch {
        continue;
      }
    }
    const title = link.querySelector('span');
    files.set(key, { raw, local, title: title ? title.textContent : '' });
  }

  function openLink(anchor, file) {
    if (file) {
      anchor.setAttribute('href', file.raw);
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    } else {
      anchor.removeAttribute('href');
      anchor.removeAttribute('target');
      anchor.removeAttribute('rel');
    }
  }

  let volumeCount = 0;
  for (const box of document.querySelectorAll('main [data-file]')) {
    const key = box.dataset.file;
    const file = files.get(key);
    if (key === 'guide') {
      openLink(box, file);
      if (file) {
        box.removeAttribute('aria-disabled');
        box.removeAttribute('title');
      } else {
        box.setAttribute('aria-disabled', 'true');
        box.title = 'Not available in this edition';
      }
      continue;
    }
    const volume = key.startsWith('volume-');
    const open = box.querySelector(volume ? '.volume' : '[data-open]');
    const download = box.querySelector('[download]');
    openLink(open, file);
    download.hidden = !(file && file.local);
    if (download.hidden) download.removeAttribute('href');
    else download.setAttribute('href', file.raw);
    if (volume) {
      if (file) volumeCount++;
      const title = file ? file.title : '';
      box.querySelector('.type').hidden = !file;
      box.classList.toggle('titled', Boolean(title));
      const label = box.querySelector('.subtitle');
      label.textContent = title;
      label.hidden = !title;
    } else {
      open.hidden = !file;
      open.querySelector('span').textContent = file && file.local ? 'Read PDF' : 'Open PDF';
      const unavailable = box.querySelector('.pending');
      unavailable.hidden = Boolean(file);
      unavailable.textContent = 'Not available in this edition';
    }
  }
  const version = selected.querySelector('.edition-version').textContent;
  const date = selected.querySelector('time').textContent;
  document.querySelector('.edition-info span').textContent = version;
  document.querySelector('.edition-info time').textContent = date;
  document.getElementById('file-count').textContent = files.size + ' of 15 files';
  document.getElementById('volume-count').textContent = volumeCount + ' of 12 PDFs';
  document.getElementById('edition-heading').textContent = 'Archived edition';
  document.getElementById('edition-back').hidden = false;
  document.title = version + ' · ' + document.title;
})();
