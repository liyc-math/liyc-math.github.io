(() => {
  'use strict';
  for (const box of document.querySelectorAll('details[data-release-tag]')) {
    let loaded = false;
    box.addEventListener('toggle', async () => {
      if (!box.open || loaded) return;
      loaded = true;
      const status = box.querySelector('.evidence-status');
      const tag = box.dataset.releaseTag;
      if (!/^paper-[a-z0-9]+(?:-[a-z0-9]+)*-v[1-9][0-9]{0,3}$/.test(tag)) return;
      const api = 'https://api.github.com/repos/liyc-math/liyc-math.github.io/releases/tags/' + encodeURIComponent(tag);
      try {
        const response = await fetch(api, {headers: {'Accept': 'application/vnd.github+json'}});
        if (response.status === 404) {
          status.textContent = 'No public GitHub Release is currently available for this version. Check the file history for earlier records.';
          return;
        }
        if (!response.ok) throw new Error('GitHub API HTTP ' + response.status);
        const r = await response.json();
        if (r.tag_name !== tag || r.draft || !r.published_at) throw new Error('No published release');
        const date = new Date(r.published_at);
        if (!Number.isFinite(date.getTime())) throw new Error('Invalid publication date');
        status.textContent = 'GitHub Release published: ' + date.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC') + '. ' + (r.immutable === true ? 'GitHub reports this release as immutable. ' : '') + 'The release provides the archived files and SHA-256 manifest.';
      } catch (_) {
        status.textContent = 'The release time could not be retrieved. Use the GitHub Release or file history link above to check the record directly.';
        loaded = false;
      }
    });
  }
})();
