/* ============ i18n framework: string tables, one drop-in file per locale ============
 * English ships first and acts as the source language: message keys ARE the
 * English strings, so the default experience never depends on a table.
 *
 * A new locale registers one flat object:
 *   I18n.register('de', { 'START GAME': 'SPIEL STARTEN', ... });
 * Static markup uses data-i18n / data-i18n-aria / data-i18n-title attributes;
 * dynamic code calls I18n.t('English source string', vars).
 *
 * Works as a browser global (window.I18n) and as a CommonJS module for tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.I18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STORAGE_KEY = 'snake-locale';
  const FALLBACK = 'en';

  const state = {
    locale: FALLBACK,
    tables: { [FALLBACK]: {} },
    listeners: [],
  };

  function interpolate(template, vars) {
    if (!vars) return template;
    return String(template).replace(/\{(\w+)\}/g, (match, key) =>
      Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match);
  }

  function t(key, vars) {
    const source = String(key == null ? '' : key);
    const table = state.tables[state.locale] || {};
    const fallbackTable = state.tables[FALLBACK] || {};
    const translated = Object.prototype.hasOwnProperty.call(table, source)
      ? table[source]
      : Object.prototype.hasOwnProperty.call(fallbackTable, source)
        ? fallbackTable[source]
        : source;
    return interpolate(translated, vars);
  }

  function register(locale, table) {
    if (typeof locale !== 'string' || !/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(locale)) {
      throw new Error(`I18n: invalid locale tag "${locale}"`);
    }
    if (!table || typeof table !== 'object' || Array.isArray(table)) {
      throw new Error('I18n: table must be a plain object');
    }
    state.tables[locale] = { ...(state.tables[locale] || {}), ...table };
    return true;
  }

  function getLocale() { return state.locale; }

  function available() { return Object.keys(state.tables); }

  function persist(tag) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, tag);
    } catch (e) { /* private mode: keep going with the in-memory value */ }
  }

  function readStored() {
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(STORAGE_KEY) || '';
    } catch (e) { /* ignore */ }
    return '';
  }

  /* Pick a stored choice, else the best browser language we have a table for,
   * else English (the source language always renders without a table). */
  function detect() {
    const stored = readStored();
    if (stored && state.tables[stored]) return stored;
    const candidates = [];
    try {
      if (typeof navigator !== 'undefined') {
        const list = [navigator.language].concat(navigator.languages || []);
        for (const raw of list) {
          if (typeof raw === 'string' && raw) {
            candidates.push(raw, raw.split('-')[0]);
          }
        }
      }
    } catch (e) { /* ignore */ }
    for (const candidate of candidates) {
      if (state.tables[candidate]) return candidate;
      // exact tag missing: try the base language against registered regions
      const base = String(candidate).split('-')[0];
      const match = available().find((tag) => tag === base || tag.startsWith(`${base}-`));
      if (match) return match;
    }
    return FALLBACK;
  }

  function setLocale(locale) {
    if (!state.tables[locale]) return false;
    state.locale = locale;
    persist(locale);
    state.listeners.forEach((fn) => { try { fn(locale); } catch (e) { /* listener errors stay isolated */ } });
    return true;
  }

  function onChange(fn) {
    if (typeof fn === 'function') state.listeners.push(fn);
  }

  /* Translate static markup in place:
   *   data-i18n="KEY"          -> textContent
   *   data-i18n-aria="KEY"     -> aria-label
   *   data-i18n-title="KEY"    -> title
   *   data-i18n-placeholder="KEY" -> placeholder
   * Runs again automatically after setLocale(). */
  function apply(rootNode) {
    const scope = rootNode || (typeof document !== 'undefined' ? document : null);
    if (!scope || !scope.querySelectorAll) return 0;
    let count = 0;
    const attr = (name, setter) => {
      scope.querySelectorAll(`[${name}]`).forEach((el) => {
        const key = el.getAttribute(name);
        if (key == null) return;
        setter(el, t(key));
        count++;
      });
    };
    attr('data-i18n', (el, value) => { el.textContent = value; });
    attr('data-i18n-aria', (el, value) => { el.setAttribute('aria-label', value); });
    attr('data-i18n-title', (el, value) => { el.setAttribute('title', value); });
    attr('data-i18n-placeholder', (el, value) => { el.setAttribute('placeholder', value); });
    return count;
  }

  function init() {
    state.locale = detect();
    if (typeof document !== 'undefined') apply(document);
    return state.locale;
  }

  return {
    t, register, setLocale, getLocale, detect, available, apply, init, onChange,
    STORAGE_KEY,
    // exposed for tests
    _state: state,
  };
});
