'use strict';
(() => {
  const channel = new URLSearchParams(location.search).get('from');
  // Social apps may drop the language fragment when linkifying a caption.
  if (!location.hash && ["ig", "pin", "x"].includes(channel)) {
    location.replace("#en");
  }
  if (['xhs', 'douyin', 'ig', 'pin', 'x'].includes(channel)) {
    for (const a of document.querySelectorAll('[data-apple]')) {
      const url = new URL(a.href);
      url.searchParams.set('ct', 'lume-light-' + channel);
      a.href = url.href;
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
