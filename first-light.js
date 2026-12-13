'use strict';
(() => {
  const channel = new URLSearchParams(location.search).get('from');
  // Some social apps strip the language fragment. site.js still honors explicit choices.
  const markets = new Map([
    ['xhs', 'zh-Hans'], ['douyin', 'zh-Hans'], ['jp', 'ja'], ['kr', 'ko'],
    ['ig', 'en'], ['pin', 'en'], ['x', 'en'], ['threads', 'en'],
    ['yt', 'en'], ['tiktok', 'en'], ['reddit', 'en'], ['ph', 'en']
  ]);
  if (markets.has(channel)) {
    document.documentElement.lang = markets.get(channel);
    for (const a of document.querySelectorAll('[data-apple]')) {
      const url = new URL(a.href);
      url.searchParams.set('ct', 'lume-light-' + channel);
      a.href = url.href;
    }
  }
  // The shared social posts used #en as a fallback for every visitor.
  // Only adjust that initial landing. Keep language-specific links and manual choices.
  const language = navigator.language.toLowerCase().split('-')[0];
  if (language === 'ja' || language === 'ko') {
    const shared = ['threads', 'x', 'ig', 'pin', 'tiktok'].includes(channel);
    if (!location.hash && (!channel || markets.get(channel) === 'en')) {
      document.documentElement.lang = language;
    } else if (shared && location.hash === '#en' &&
               performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
      history.replaceState(history.state, '', '#' + language);
    }
  }
  for (const view of document.querySelectorAll('.viewer')) {
    for (const btn of view.querySelectorAll('button')) {
      btn.addEventListener('click', () => {
        for (const panel of view.querySelectorAll('figure')) panel.hidden = panel.dataset.scene !== btn.dataset.shot;
        for (const option of view.querySelectorAll('button')) option.setAttribute('aria-pressed', String(option === btn));
      });
    }
    for (const slider of view.querySelectorAll('input')) {
      const update = () => slider.parentNode.style.setProperty('--cut', slider.value + '%');
      slider.addEventListener('input', update);
      update();
    }
  }
})();
