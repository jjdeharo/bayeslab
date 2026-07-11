(function (root) {
  'use strict';

  const PACKS = root.BayesI18N || (root.BayesI18N = {});
  const DEFAULT = 'es';
  // Orden de presentación de idiomas. Solo aparecen los realmente cargados.
  const ORDER = ['es', 'ca', 'gl', 'eu', 'en'];
  const STORAGE_KEY = 'bayeslab-lang';
  const listeners = [];
  let currentCode = DEFAULT;

  function available() {
    return ORDER.filter((code) => PACKS[code]);
  }

  function get(code) {
    return PACKS[code] || PACKS[DEFAULT];
  }

  function detect() {
    let stored = null;
    try { stored = window.localStorage.getItem(STORAGE_KEY); } catch (error) { stored = null; }
    if (stored && PACKS[stored]) return stored;
    const nav = (navigator.language || 'es').slice(0, 2).toLowerCase();
    if (PACKS[nav]) return nav;
    return DEFAULT;
  }

  function current() {
    return get(currentCode);
  }

  function apply() {
    const pack = current();
    document.documentElement.lang = pack.code || currentCode;
    document.documentElement.dir = pack.dir || 'ltr';
  }

  function setLang(code) {
    if (!PACKS[code]) return;
    currentCode = code;
    try { window.localStorage.setItem(STORAGE_KEY, code); } catch (error) { /* sin storage */ }
    apply();
    listeners.forEach((cb) => cb(current()));
  }

  function onChange(cb) {
    if (typeof cb === 'function') listeners.push(cb);
  }

  function init() {
    currentCode = detect();
    apply();
  }

  root.I18N = {
    DEFAULT,
    available,
    get,
    current,
    code: () => currentCode,
    setLang,
    onChange,
    init,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
