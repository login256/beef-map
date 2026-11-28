'use strict';

// Keep a local copy of the atlas usable without requesting the Star count.
if (location.protocol === 'https:' || location.protocol === 'http:') {
  const button = document.querySelector('.starLink');
  fetch('https://api.github.com/repos/login256/beef-map', {credentials:'omit', referrerPolicy:'no-referrer'})
    .then(response => response.ok ? response.json() : null)
    .then(repo => {
      const stars = repo?.stargazers_count;
      if (!Number.isSafeInteger(stars) || stars < 0) return;
      const count = button.querySelector('.starCount');
      count.textContent = new Intl.NumberFormat('en', {notation:'compact'}).format(stars);
      count.hidden = false;
      button.setAttribute('aria-label', '前往 GitHub 为 Beef Map 点 Star，当前 ' + stars + ' 个 Star');
    })
    .catch(() => {}); // Keep the ordinary GitHub link when the count is unavailable.
}
