/* ============ Shared moderation: nickname rules + profanity filter ============
 * Used by the browser client (name input) and the Node server (join + profile
 * API). Works as a browser global (window.Moderation) and as a CommonJS module.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Moderation = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Kept intentionally compact: enough to catch common abuse in nicknames
  // without turning this file into a word list project. Matching normalizes
  // leet speak and repeated characters first.
  const WORDS = [
    'shit', 'fuck', 'bitch', 'bastard', 'asshole', 'dickhead', 'dick', 'cock',
    'pussy', 'whore', 'slut', 'cunt', 'nigger', 'nigga', 'faggot', 'fag',
    'retard', 'rape', 'kill yourself', 'ks', 'nazi', 'heil', 'swastika',
    'damn', 'crap', 'ass', 'wanker', 'twat', 'bollocks',
  ];

  const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '+': 't' };

  /* Character class each plain letter may be written as (leet variants). */
  const LEET_CLASS = {
    a: '[a4@]', b: '[b8]', e: '[e3]', g: '[g9]', i: '[i1!]', l: '[l1]',
    o: '[o0]', s: '[s5$]', t: '[t7]', z: '[z2]',
  };

  const MAX_NAME_LENGTH = 14;

  function stripControls(text) {
    return String(text == null ? '' : text).replace(/[\x00-\x1f\x7f]/g, '');
  }

  /* Lowercase, expand leet, drop separators: "f.u.c.k" and "sh1t" both
   * normalize to their plain spelling. Repeated characters are collapsed per
   * needle at match time so "shitty" still contains "shit". */
  function normalizeForMatch(text) {
    let out = '';
    for (const ch of stripControls(text).toLowerCase()) {
      const mapped = LEET[ch] || ch;
      if (/[a-z]/.test(mapped)) out += mapped;
      // digits/letters that are not leet-mapped are skipped as separators
    }
    return out;
  }

  function collapseRuns(text) {
    return text.replace(/(.)\1+/g, '$1');
  }

  function isProfane(text) {
    const normalized = normalizeForMatch(text);
    if (!normalized) return false;
    const collapsed = collapseRuns(normalized);
    const spaced = normalizeForMatch(String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' '));
    for (const word of WORDS) {
      const needle = normalizeForMatch(word);
      if (!needle) continue;
      const needleCollapsed = collapseRuns(needle);
      if (normalized.includes(needle) || collapsed.includes(needleCollapsed)) return true;
      if (spaced && (spaced.includes(needle) || collapseRuns(spaced).includes(needleCollapsed))) return true;
    }
    return false;
  }

  /* Censor matched words in place while keeping the original characters.
   * Each letter also matches its leet spelling ("Sh1t" loses the "Sh1t"). */
  function filter(text, replacement = '*') {
    let result = stripControls(text);
    for (const word of WORDS) {
      if (!word.includes(' ')) {
        const pattern = word
          .split('')
          .map((ch) => (LEET_CLASS[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
          .join('');
        result = result.replace(new RegExp(pattern, 'gi'), (m) => replacement.repeat(m.length));
      }
    }
    return result;
  }

  /* Validate + clean a nickname. Returns {name, changed, rejected, reason}. */
  function sanitizeNickname(raw) {
    let name = stripControls(raw).replace(/\s+/g, ' ').trim();
    if (!name) return { name: '', changed: false, rejected: true, reason: 'empty' };
    if (name.length > MAX_NAME_LENGTH) {
      name = name.slice(0, MAX_NAME_LENGTH).trim();
    }
    // Block layout-breaking characters but allow unicode letters, numbers,
    // spaces and a small punctuation set players expect in nicknames.
    name = name.replace(/[<>{}\\`]/g, '').replace(/\s+/g, ' ').trim();
    if (!name) return { name: '', changed: false, rejected: true, reason: 'invalid' };
    const changed = name !== stripControls(raw);
    if (isProfane(name)) {
      const censored = filter(name);
      // Heavily obfuscated spellings the censored form cannot repair are
      // rejected outright rather than let through.
      if (isProfane(censored)) return { name: '', changed: false, rejected: true, reason: 'profanity' };
      return { name: censored, changed: true, rejected: false, reason: 'profanity' };
    }
    return { name, changed, rejected: false, reason: '' };
  }

  return {
    WORDS,
    MAX_NAME_LENGTH,
    normalizeForMatch,
    isProfane,
    filter,
    sanitizeNickname,
  };
});
