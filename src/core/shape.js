// Turns text into a "band": a HEIGHT-row boolean matrix of square Kufic cells.
// Handles Arabic joining forms, lam-alef, right-to-left order, and mixed Latin runs.

import { ARABIC, LATIN, HEIGHT, BASELINE, RIGHT_JOINING, NON_JOINING, toMatrix } from './glyphs.js';

// Arabic and Arabic Supplement (U+0750–U+077F, which holds letters such as ݣ).
const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F]/;
const DIACRITICS = /[ً-ٰٟۖ-ۭ]/g;
const ALEFS = new Set(['ا', 'أ', 'إ', 'آ', 'ٱ']);
const WORD_GAP = 3;

/** Split into tokens: lam+alef becomes one token, diacritics removed. */
// Arabic presentation forms (ﻻ, ﷲ, ﺐ...), as text copied out of a PDF often is,
// decompose under NFKC into ordinary letters, which have glyphs.
const PRESENTATION = /[\uFB50-\uFDFF\uFE70-\uFEFF]/g;
// Invisible marks: direction marks (LRM, RLM, embeddings, isolates), the zero-width
// joiner and the byte-order mark. They draw nothing, so they are dropped. The
// zero-width non-joiner (ZWNJ, U+200C) stays: Persian uses it to stop a join
// inside a word (می‌خواهم), and as a non-letter it breaks the join by itself.
const INVISIBLE = /[\u200B\u200D\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
export const ZWNJ = '\u200C';
// Latin letters written as two: the German ß is SS in capitals (STRASSE), Œ and
// Æ are O+E and A+E, and the typographic ligatures (ﬁ ﬂ ﬀ ﬃ ﬄ ﬅ ﬆ) that
// word processors and PDFs put in English text fall apart under NFKC.
// Letters with a stroke through them (Polish Ł, Danish Ø, Croatian Đ, Maltese
// Ħ, Sámi Ŧ) have no accent to strip under NFD, so they are named here with
// their base letter: Łódź is drawn as LODZ, not ÓDŹ. Icelandic Þ and ð are
// written TH and D in English (Þór is Thor).
const LATIN_PAIRS = {
  'ß': 'ss', 'ẞ': 'SS', 'œ': 'oe', 'Œ': 'OE', 'æ': 'ae', 'Æ': 'AE',
  'Ł': 'L', 'ł': 'l', 'Ø': 'O', 'ø': 'o', 'Đ': 'D', 'đ': 'd', 'Ħ': 'H', 'ħ': 'h', 'Ŧ': 'T', 'ŧ': 't',
  'Ð': 'D', 'ð': 'd', 'Þ': 'TH', 'þ': 'th',
};
const LATIN_LIGATURES = /[\uFB00-\uFB06]/g;
// Full-width letters, digits and marks (ＡＢＣ１２３！), typed with a Chinese,
// Japanese or Korean keyboard, and the full-width space, are the ordinary ones under NFKC.
const FULL_WIDTH = /[\u3000\uFF01-\uFF5E]/g;
// Letterlike symbols that stand for letters: the numero sign № is "No", and the
// one-character ℃ and ℉ are °C and °F under NFKC.
const LETTERLIKE = /[\u2103\u2109\u2116]/g;
// Superscript and subscript digits (m², km³, H₂O, CO₂) are the ordinary digits
// under NFKC, and the fraction characters (½ ¼ ¾ ⅓ ⅛) are digits around the
// fraction slash ⁄, which glyphs.js draws as /. At one band high there is no
// room for small raised digits, so m² comes out as M2 and ½ as 1/2.
const DIGIT_FORMS = /[\u00B2\u00B3\u00B9\u00BC-\u00BE\u2070\u2074-\u2079\u2080-\u2089\u2150-\u215F\u2189]/g;
export function tokenize(text) {
  const plain = text.replace(PRESENTATION, (c) => c.normalize('NFKC'))
    .replace(LATIN_LIGATURES, (c) => c.normalize('NFKC'))
    .replace(FULL_WIDTH, (c) => c.normalize('NFKC'))
    .replace(LETTERLIKE, (c) => c.normalize('NFKC'))
    .replace(DIGIT_FORMS, (c) => c.normalize('NFKC'))
    .replace(/[ßẞœŒæÆŁłØøĐđĦħŦŧÐðÞþ]/g, (c) => LATIN_PAIRS[c]);
  const chars = [...plain.normalize('NFC').replace(DIACRITICS, '').replace(INVISIBLE, '')];
  const out = [];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === 'ل' && ALEFS.has(chars[i + 1])) { out.push('لا'); i++; continue; }
    out.push(chars[i]);
  }
  return out;
}

const isArabic = (t) => t in ARABIC;
// Latin glyph for a token. An accented letter (é, Ñ, ç, ö...) uses the glyph of
// its base letter, so "Café" is drawn as CAFE instead of losing its last letter.
const latinGlyph = (t) => LATIN[t.toUpperCase()] || LATIN[t.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()];

/** Characters of `text` that have no glyph and would be left out (each listed once). */
export function unsupported(text) {
  const seen = new Set();
  for (const t of tokenize(String(text))) {
    if (/\s/.test(t) || t === ZWNJ || isArabic(t) || latinGlyph(t)) continue;
    seen.add(t);
  }
  return [...seen];
}
const joinsNext = (t) => isArabic(t) && !RIGHT_JOINING.has(t) && !NON_JOINING.has(t);
const joinsPrev = (t) => isArabic(t) && !NON_JOINING.has(t);

/** Arabic contextual forms for a run of tokens in logical order. */
export function arabicForms(tokens) {
  return tokens.map((t, i) => {
    if (!isArabic(t)) return null;
    const prev = tokens[i - 1], next = tokens[i + 1];
    const p = prev !== undefined && joinsNext(prev) && joinsPrev(t);
    const n = next !== undefined && joinsNext(t) && joinsPrev(next);
    return p && n ? 'med' : p ? 'fin' : n ? 'ini' : 'iso';
  });
}

// Paired marks that turn round in right-to-left text (Unicode Bidi_Mirrored).
const MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '«': '»', '»': '«', '<': '>', '>': '<', '‹': '›', '›': '‹' };
const mirror = (it) => (it.kind === 'glyph' && MIRROR[it.token] ? { ...it, token: MIRROR[it.token], m: toMatrix(latinGlyph(MIRROR[it.token])) } : it);

/**
 * Build visual-order items for one text.
 * item = { kind: 'glyph', m: matrix, joinLeft: bool } | { kind: 'space' }
 * joinLeft means the item connects to the item on its LEFT via the baseline.
 */
export function layoutItems(text) {
  // Several spaces in a row (or a tab, a line break) make one word gap, as in
  // typed text; a double space pasted by mistake used to triple the gap.
  const tokens = tokenize(text.trim()).filter((t, i, all) => !(/\s/.test(t) && /\s/.test(all[i - 1] ?? '')));
  const rtl = tokens.some((t) => ARABIC_RE.test(t));
  const forms = arabicForms(tokens);

  // Logical items
  const logical = tokens.map((t, i) => {
    if (/\s/.test(t)) return { kind: 'space' };
    if (isArabic(t)) {
      return { kind: 'glyph', rtl: true, m: toMatrix(ARABIC[t][forms[i]]),
               joinNext: forms[i] === 'ini' || forms[i] === 'med', token: t };
    }
    const g = latinGlyph(t);
    if (!g) return null; // unsupported character: skipped
    return { kind: 'glyph', rtl: false, m: toMatrix(g), joinNext: false, token: t };
  }).filter(Boolean);

  if (!rtl) return logical.map((it) => ({ ...it, joinLeft: false }));

  // RTL paragraph: reverse, but keep Latin runs left-to-right.
  // A space between two Latin glyphs belongs to their run, so a phrase such as
  // "Hello World" inside Arabic text keeps its order instead of becoming "World Hello".
  // Only letters and digits make a left-to-right run; punctuation and brackets
  // join one only between two of them ("Hello, World"), and otherwise go with
  // the Arabic, as the Unicode bidi rules place them: the brackets of (عمر)
  // used to come out facing the wrong way, as )رمع(.
  const isLatin = (it) => it && it.kind === 'glyph' && !it.rtl && /[\p{L}\p{N}]/u.test(it.token);
  const nextGlyph = (i) => logical.slice(i + 1).find((x) => x.kind !== 'space' && (x.rtl || /[\p{L}\p{N}]/u.test(x.token)));
  const runs = [];
  for (const [i, it] of logical.entries()) {
    const neutral = it.kind === 'space' || (!it.rtl && !isLatin(it));
    // A % after European digits stays with them (50% in an Arabic sentence);
    // the Arabic ٪ after ٥٠ goes to their left, as Arabic text shows it.
    const latin = isLatin(it) || (neutral && runs.at(-1)?.latin && (isLatin(nextGlyph(i)) || (it.token === '%' && /[0-9]/.test(logical[i - 1]?.token))));
    const last = runs[runs.length - 1];
    if (last && last.latin === latin && latin) last.items.push(it);
    else runs.push({ latin, items: [it] });
  }
  const visual = [];
  for (const run of runs.reverse()) {
    if (run.latin) visual.push(...run.items);
    else visual.push(...run.items.slice().reverse().map(mirror));
  }
  // In visual order an Arabic glyph that joins its next (logical) letter connects leftwards.
  return visual.map((it) => ({ ...it, joinLeft: it.kind === 'glyph' && it.rtl && it.joinNext }));
}

/**
 * Text -> { w, h, cells: boolean[h][w] } (no padding).
 * opts.minWidth: stretch the joins with kashida (extra baseline cells), like a
 * calligrapher would, until the band is at least this many cells wide.
 */
export function band(text, opts = {}) {
  const items = layoutItems(text);
  const joins = items.filter((it, i) => it.kind === 'glyph' && items[i + 1]?.joinLeft).length;
  let natural = 0;
  items.forEach((it, i) => {
    natural += it.kind === 'space' ? WORD_GAP : it.m[0].length + (items[i + 1]?.kind === 'glyph' ? 1 : 0);
  });
  const extra = opts.minWidth && joins ? Math.max(0, opts.minWidth - natural) : 0;
  let joinIdx = 0;
  const cols = []; // each col = boolean[HEIGHT]
  const empty = () => new Array(HEIGHT).fill(false);
  items.forEach((it, i) => {
    if (it.kind === 'space') { for (let k = 0; k < WORD_GAP; k++) cols.push(empty()); return; }
    const w = it.m[0].length;
    for (let x = 0; x < w; x++) cols.push(it.m.map((row) => row[x]));
    const next = items[i + 1];
    if (next && next.kind === 'glyph') {
      let n = 1;
      const joined = next.joinLeft; // the glyph on the right connects leftwards to this one
      if (joined && extra) {
        // spread the extra cells as evenly as possible across all joins
        n += Math.floor(extra * (joinIdx + 1) / joins) - Math.floor(extra * joinIdx / joins);
        joinIdx++;
      }
      for (let k = 0; k < n; k++) {
        const c = empty();
        if (joined) c[BASELINE] = true;
        cols.push(c);
      }
    }
  });
  const w = cols.length;
  const cells = Array.from({ length: HEIGHT }, (_, y) => cols.map((c) => c[y]));
  return { w, h: HEIGHT, cells };
}

/** Return a copy padded with `p` empty cells on every side. */
export function pad(b, p = 1) {
  const w = b.w + 2 * p, h = b.h + 2 * p;
  const cells = Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      const sx = x - p, sy = y - p;
      return sy >= 0 && sy < b.h && sx >= 0 && sx < b.w ? b.cells[sy][sx] : false;
    }));
  return { w, h, cells };
}
