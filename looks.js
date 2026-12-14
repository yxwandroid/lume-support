'use strict';
(() => {
  const channel = new URLSearchParams(location.search).get('from');
  if (['x','threads','ig','xhs','douyin','pin','yt','tiktok','ph','x-rain','threads-rain','jp','kr','reddit'].includes(channel)) {
    for (const link of document.querySelectorAll('[data-winter]')) {
      const url = new URL(link.href);
      url.searchParams.set('ct','lume-winter-' + channel);
      link.href = url.href;
    }
    // Keep the incoming campaign on this reader's path to the recipe.
    // A freshly shared recipe below remains independent of the original source.
    for (const link of document.querySelectorAll('a[href^="recipe.html?look="]')) {
      const url = new URL(link.href);
      const family = document.querySelector('[data-apple]') ? 'light' : 'winter';
      url.searchParams.set('from',family + '-' + channel);
      link.href = url.href;
    }
    for (const link of document.querySelectorAll('nav [href^="winter-"]')) {
      const url = new URL(link.href);
      url.searchParams.set('from',channel);
      link.href = url.href;
    }
  }
  for (const button of document.querySelectorAll('[data-toggle]')) {
    const image = button.closest('figure').querySelector('img');
    const edited = image.src;
    button.hidden = false;
    button.addEventListener('click', () => {
      const showOriginal = image.src === edited;
      image.src = showOriginal ? button.dataset.toggle : edited;
      button.textContent = showOriginal ? button.dataset.second : button.dataset.first;
    });
  }
  for (const button of document.querySelectorAll('[data-share]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const status = button.nextElementSibling;
      status.replaceChildren();
      const url = new URL('recipe.html',location.href);
      url.searchParams.set('look',button.dataset.share);
      url.searchParams.set('lang',document.documentElement.lang);
      if (navigator.share) {
        try { await navigator.share({title:document.title,url:url.href}); return; }
        catch (error) { if (error.name === 'AbortError') return; }
      }
      try { await navigator.clipboard.writeText(url.href); status.textContent = button.dataset.label; }
      catch {
        const input = document.createElement('input');
        input.readOnly = true;
        input.className = 'copy';
        input.value = url.href;
        input.setAttribute('aria-label',button.dataset.alt);
        status.append(button.dataset.alt,input);
        input.select();
      }
    });
  }
})();
