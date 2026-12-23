/* English | العربية for the whole page.
   The page is written in English. Arabic comes from window.AR_DICT
   (one file per page), keyed by the English text with spaces squeezed.
   Elements with data-en/data-ar swap their own text, .wfl blocks show by
   language, and video boxes (.vsw) follow the page language.
   The choice is kept in localStorage so the case pages follow it. */
(() => {
  const KEY = 'site-lang';
  const D = window.AR_DICT || {};
  const root = document.documentElement;
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const ATTRS = ['aria-label', 'title', 'alt', 'placeholder'];
  const SKIP = 'script,style,noscript,[data-noi18n],.wfl,[data-en],.lang,.cap[data-cap-ar],.sitelang';
  let lang = 'en', texts = [], attrs = [], meta = null, title = '';

  const read = () => {
    try { const q = new URLSearchParams(location.search).get('lang'); if (q === 'ar' || q === 'en') return q; } catch (e) {}
    try { return localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'; } catch (e) { return 'en'; }
  };

  const collect = () => {
    texts = []; attrs = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const v = n.nodeValue;
      if (!/[A-Za-z]/.test(v) || !n.parentElement || n.parentElement.closest(SKIP)) continue;
      texts.push({ n, en: v });
    }
    document.querySelectorAll(ATTRS.map(a => '[' + a + ']').join(',')).forEach(el => {
      if (el.closest(SKIP)) return;
      ATTRS.forEach(a => { const v = el.getAttribute(a); if (v && /[A-Za-z]/.test(v)) attrs.push({ el, a, en: v }); });
    });
    meta = document.querySelector('meta[name=description]');
    if (meta) meta.dataset.en = meta.content;
    title = document.title;
  };

  const tr = s => D[norm(s)];
  const swapText = (en) => {
    const ar = tr(en); if (!ar) return en;
    const lead = en.match(/^\s*/)[0], trail = en.match(/\s*$/)[0];
    return lead + ar + trail;
  };

  const apply = next => {
    lang = next === 'ar' ? 'ar' : 'en';
    const ar = lang === 'ar';
    root.lang = lang; root.dir = ar ? 'rtl' : 'ltr';
    texts.forEach(t => { if (t.n.isConnected) t.n.nodeValue = ar ? swapText(t.en) : t.en; });
    attrs.forEach(t => t.el.setAttribute(t.a, ar ? (tr(t.en) || t.en) : t.en));
    if (meta) meta.content = ar ? (tr(meta.dataset.en) || meta.dataset.en) : meta.dataset.en;
    document.title = ar ? (tr(title) || title) : title;
    document.querySelectorAll('[data-en][data-ar]').forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll('.wfl[data-wl]').forEach(el => { el.hidden = el.dataset.wl !== lang; });
    document.querySelectorAll('.vsw .lang button[data-l="' + lang + '"]').forEach(b => { if (b.getAttribute('aria-pressed') !== 'true') b.click(); });
    document.querySelectorAll('.sitelang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sl === lang)));
    document.querySelectorAll('a[data-keeplang]').forEach(a => {
      const u = a.getAttribute('href').split('?')[0];
      a.setAttribute('href', ar ? u + '?lang=ar' : u);
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('site-lang', { detail: lang }));
  };

  window.siteLang = { get: () => lang, t: s => (lang === 'ar' && tr(s)) || s, set: apply };

  const start = () => {
    collect();
    document.querySelectorAll('.sitelang button').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.sl === lang) return;
      apply(b.dataset.sl);
    }));
    document.querySelectorAll('.sitelang').forEach(g => { g.hidden = false; });
    const first = read();
    if (first === 'ar') apply('ar'); else { root.lang = 'en'; root.dir = 'ltr'; document.querySelectorAll('.wfl[data-wl]').forEach(el => { el.hidden = el.dataset.wl !== 'en'; }); }
  };
  /* runs after the page's own scripts and the video switch (all deferred or inline before it) */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
