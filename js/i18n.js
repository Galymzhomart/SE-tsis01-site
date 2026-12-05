/* Language engine.
   - Detects the language: ?lang= in URL → localStorage → browser languages → "ru".
   - Applies a dictionary from window.I18N to elements with data-i18n* attributes.
   - Handles the ҚАЗ / РУС / ENG buttons and remembers the choice.
   Exposes two read-only helpers on window.I18N (non-enumerable, so they are not
   mistaken for languages): I18N.t(key) and I18N.lang. */
(function () {
  'use strict';

  const SUPPORTED = ['kk', 'ru', 'en'];
  const DEFAULT_LANG = 'ru';
  const STORAGE_KEY = 'lang';
  const dicts = (window.I18N = window.I18N || {});
  const warned = new Set();
  let current = DEFAULT_LANG;

  // attribute → how to write the translated value into the element
  const BINDINGS = {
    'data-i18n': (el, value) => { el.textContent = value; },
    'data-i18n-alt': (el, value) => { el.setAttribute('alt', value); },
    'data-i18n-aria-label': (el, value) => { el.setAttribute('aria-label', value); },
    'data-i18n-placeholder': (el, value) => { el.setAttribute('placeholder', value); },
    'data-i18n-content': (el, value) => { el.setAttribute('content', value); }
  };

  const isSupported = (lang) => SUPPORTED.includes(lang);

  // localStorage can throw (private mode, blocked storage) — the site must still work.
  function readStored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function store(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* not critical */ }
  }

  function fromUrl() {
    return new URLSearchParams(window.location.search).get('lang');
  }

  function fromBrowser() {
    const prefs = navigator.languages || [navigator.language || ''];
    for (const pref of prefs) {
      const base = String(pref).toLowerCase().split('-')[0];
      if (isSupported(base)) return base;
    }
    return null;
  }

  function detect() {
    return [fromUrl(), readStored(), fromBrowser()].find(isSupported) || DEFAULT_LANG;
  }

  // Translate one key; missing keys fall back to Russian, then to the key itself.
  function t(key) {
    const dict = dicts[current] || {};
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    if (!warned.has(current + key)) {
      warned.add(current + key);
      console.warn(`[i18n] "${key}" missing in "${current}", using "${DEFAULT_LANG}"`);
    }
    const fallback = dicts[DEFAULT_LANG] || {};
    return Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : key;
  }

  function apply(lang) {
    if (!dicts[lang]) {
      console.warn(`[i18n] dictionary "${lang}" is not loaded, using "${DEFAULT_LANG}"`);
      lang = DEFAULT_LANG;
    }
    current = lang;
    document.documentElement.lang = lang;

    Object.keys(BINDINGS).forEach((attr) => {
      document.querySelectorAll(`[${attr}]`).forEach((el) => {
        const value = t(el.getAttribute(attr));
        BINDINGS[attr](el, value);
        // Visible placeholder style for facts the owner has not provided yet.
        if (attr === 'data-i18n') el.classList.toggle('todo', value.startsWith('TODO'));
      });
    });

    document.querySelectorAll('[data-lang-button]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-button') === lang));
    });

    document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang } }));
  }

  function setLanguage(lang) {
    if (!isSupported(lang) || lang === current) return;
    apply(lang);
    store(lang);
    // Keep ?lang= in the address bar so the current view can be shared as a link.
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    } catch (e) { /* e.g. some file:// contexts — not critical */ }
  }

  Object.defineProperties(dicts, {
    t: { value: t },
    lang: { get: () => current }
  });

  document.documentElement.classList.add('js');

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-lang-button]');
    if (btn) setLanguage(btn.getAttribute('data-lang-button'));
  });

  apply(detect());
}());
