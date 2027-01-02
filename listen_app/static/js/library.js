(() => {
  const list = document.getElementById('local-library-list');
  const rows = document.getElementById('library-rows');
  const status = document.getElementById('library-scan-status');
  const refresh = document.getElementById('refresh-library');
  const destination = document.getElementById('library-destination-path');
  const template = document.getElementById('library-row');
  const empty = document.getElementById('empty-library');
  const articles = new Map();
  let timer;
  let pollDelay = 150;
  let fetching = false;
  let refreshRequested = false;
  let snapshotRevision = null;
  function invalidateActions() {
    snapshotRevision = null;
    for (const article of articles.values()) article.querySelector('button').disabled = true;
  }

  function showItems(items, error) {
    const present = new Set(items.map(item => item.relative));
    for (const [relative, article] of articles) {
      if (present.has(relative)) continue;
      if (article.contains(document.activeElement)) refresh.focus();
      article.remove();
      articles.delete(relative);
    }
    let next = rows.firstElementChild;
    for (const item of items) {
      let article = articles.get(item.relative);
      if (!article) {
        article = template.content.firstElementChild.cloneNode(true);
        articles.set(item.relative, article);
      }
      const title = article.querySelector('h3');
      const caption = article.querySelector('p');
      const button = article.querySelector('button');
      if (title.textContent !== item.name) title.textContent = item.name;
      const description = L(item.status);
      if (caption.textContent !== description) caption.textContent = description;
      button.dataset.relative = item.relative;
      if (!button.dataset.moving) button.disabled = snapshotRevision === null || !item.ready || list.dataset.hasDestination !== 'yes';
      if (article !== next) rows.insertBefore(article, next);
      next = article.nextElementSibling;
    }
    empty.hidden = items.length > 0 || Boolean(error);
    list.hidden = items.length === 0 && Boolean(error);
  }

  async function refreshLibrary(force = false) {
    clearTimeout(timer);
    refreshRequested ||= force;
    if (fetching) return;
    fetching = true;
    invalidateActions();
    list.setAttribute('aria-busy', 'true');
    if (force) status.textContent = L('Checking local books…');
    const url = refreshRequested ? '/api/library?refresh=1' : '/api/library';
    refreshRequested = false;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.scanning) {
        status.textContent = L('Checking local books…');
        timer = setTimeout(refreshLibrary, pollDelay);
        pollDelay = Math.min(1500, pollDelay * 2);
      } else {
        pollDelay = 150;
        status.textContent = data.error || '';
        snapshotRevision = !data.error && Number.isInteger(data.revision) ? data.revision : null;
        list.dataset.hasDestination = data.destination ? 'yes' : 'no';
        destination.textContent = data.destination || L('Choose a library folder in Settings first.');
        showItems(data.items, data.error);
        list.setAttribute('aria-busy', 'false');
      }
    } catch {
      empty.hidden = true;
      list.hidden = articles.size === 0;
      list.setAttribute('aria-busy', 'false');
      status.textContent = L('Could not read the local library. Please refresh.');
    } finally {
      fetching = false;
      if (refreshRequested) refreshLibrary(true);
    }
  }

  async function sendLocalItem(button) {
    if (snapshotRevision === null) return;
    const revision = snapshotRevision;
    invalidateActions();
    button.dataset.moving = 'yes';
    button.disabled = true;
    button.textContent = L('Moving…');
    try {
      const response = await fetch('/library/transfer', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({relative: button.dataset.relative, revision})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      notify(result.message);
      button.textContent = result.moved ? L('✓ In library') : L('Move requested');
      setTimeout(() => {
        delete button.dataset.moving;
        button.textContent = L('Send to library →');
        refreshLibrary(true);
      }, result.moved ? 0 : 2500);
    } catch (error) {
      notify(error.message);
      delete button.dataset.moving;
      button.textContent = L('Send to library →');
      refreshLibrary(true);
    }
  }

  rows.addEventListener('click', event => {
    const button = event.target.closest('.library-transfer');
    if (button && !button.disabled) sendLocalItem(button);
  });
  refresh.addEventListener('click', () => refreshLibrary(true));
  refreshLibrary();
})();
