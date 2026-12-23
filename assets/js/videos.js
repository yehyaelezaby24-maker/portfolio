/* Project videos with an English | العربية switch.
   All video and poster files come from one place, set here. */
(() => {
  const VIDEO_BASE = (document.currentScript && document.currentScript.dataset.base) || 'assets/media/';
  const narrow = matchMedia('(max-width: 640px)');
  const url = (name, lang, kind) => {
    const shape = narrow.matches ? 'vertical' : 'wide';
    const file = `${name}-clear${lang === 'ar' ? '-ar' : ''}-${shape}`;
    return kind === 'poster' ? `${VIDEO_BASE}${file}-poster.jpg` : `${VIDEO_BASE}${file}.mp4`;
  };
  document.querySelectorAll('.vsw').forEach(box => {
    const video = box.querySelector('video');
    const btns = [...box.querySelectorAll('.lang button')];
    const cap = box.parentElement.querySelector('.cap[data-cap-ar]');
    const name = box.dataset.video;
    let lang = 'en';
    const set = (next, keepTime) => {
      const t = keepTime ? video.currentTime : 0;
      video.pause();
      lang = next;
      video.poster = url(name, lang, 'poster');
      video.src = url(name, lang, 'video');
      video.setAttribute('aria-label', box.dataset['label' + (lang === 'ar' ? 'Ar' : 'En')]);
      video.load();
      if (t) video.addEventListener('loadedmetadata', () => { video.currentTime = t; }, { once: true });
      btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
      if (cap) {
        cap.textContent = cap.dataset['cap' + (lang === 'ar' ? 'Ar' : 'En')];
        cap.lang = lang; cap.dir = lang === 'ar' ? 'rtl' : 'ltr';
      }
    };
    btns.forEach(b => b.addEventListener('click', () => { if (b.dataset.l !== lang) set(b.dataset.l, false); }));
    narrow.addEventListener('change', () => { if (video.paused) set(lang, true); });
    box.classList.add('ready');
    set('en', false);
  });
})();
