import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compose, renderSVG, THEMES, band, tokenize, arabicForms, ARABIC, LATIN, HEIGHT, unsupported } from '../src/core/index.js';
import { toMatrix } from '../src/core/glyphs.js';
import { layoutItems } from '../src/core/shape.js';

const show = (b) => b.cells.map((r) => r.map((c) => (c ? '#' : '.')).join(''));

test('every glyph fits the 7-row band and uses only # and .', () => {
  const all = [...Object.values(ARABIC).flatMap((f) => Object.values(f)), ...Object.values(LATIN)];
  for (const g of all) {
    assert.ok(g.length <= HEIGHT);
    for (const row of g) assert.match(row, /^[#.]+$/);
    assert.equal(new Set(g.map((r) => r.length)).size, 1, `ragged glyph ${g}`);
  }
});

test('every glyph has ink on the baseline (letters sit on the line)', () => {
  for (const [k, forms] of Object.entries(ARABIC)) {
    for (const g of Object.values(forms)) assert.ok(toMatrix(g)[HEIGHT - 1].some(Boolean), `${k} floats`);
  }
});

test('lam-alef becomes a ligature and diacritics are ignored', () => {
  assert.deepEqual(tokenize('سَلام'), ['س', 'لا', 'م']);
});

test('Arabic joining forms', () => {
  assert.deepEqual(arabicForms([...'محمد']), ['ini', 'med', 'med', 'fin']);
  assert.deepEqual(arabicForms([...'دار']), ['iso', 'iso', 'iso']);
  assert.deepEqual(arabicForms([...'عمر']), ['ini', 'med', 'fin']);
});

test('Arabic is laid out right-to-left', () => {
  // ر (final) must be on the far left, ع (initial, a U shape) on the far right
  const rows = show(band('عمر'));
  assert.equal(rows[6].slice(-3), '###');
  assert.equal(rows[4].slice(-3), '#.#');
  assert.equal(rows[4].slice(0, 3), '..#');
});

test('joined letters share the baseline; non-joining ones leave a gap', () => {
  const rows = show(band('عمر'));
  assert.ok(!rows[6].includes('.'), 'baseline of a fully joined word is continuous');
  const dar = show(band('دار'));
  assert.ok(dar[6].includes('.'), 'دار has breaks');
});

test('kashida stretches to the requested width', () => {
  assert.equal(band('عمر', { minWidth: 30 }).w, 30);
  assert.equal(band('OMAR', { minWidth: 30 }).w, band('OMAR').w, 'Latin is never stretched');
});

test('square composition is square and recursion adds cells', () => {
  const a = compose('سلام', { layout: 'square', depth: 1 });
  const b = compose('سلام', { layout: 'square', depth: 3 });
  assert.equal(a.size[0], a.size[1]);
  assert.ok(b.cells.length > a.cells.length);
});

test('all layouts and themes render valid-looking SVG', () => {
  for (const layout of ['square', 'band', 'mirror', 'tile']) {
    for (const theme of Object.keys(THEMES)) {
      for (const style of ['solid', 'tile', 'dot', 'outline']) {
        const svg = renderSVG(compose('KUFI عمر', { layout }), { theme, style });
        assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'));
        assert.ok(!svg.includes('NaN') && !svg.includes('undefined'));
      }
    }
  }
});

test('animated export carries keyframes and delays', () => {
  const svg = renderSVG(compose('عمر'), { animate: true });
  assert.match(svg, /@keyframes/);
  assert.match(svg, /animation-delay/);
});

test('empty or unsupported input does not crash', () => {
  assert.equal(compose('   ').empty, true);
  assert.equal(compose('☃☃').empty, true);
});

test('Persian and Urdu letters are supported', () => {
  for (const ch of [...'پچژگیٹڈڑںہے']) assert.ok(ch in ARABIC, `${ch} missing`);
  // every letter of these words has a glyph, so nothing is skipped
  assert.equal(band('پارسی').w, band('بارسي').w);
  assert.equal(band('اردو').w > 0, true);
  // ژ and ے never join forwards, like ز and ى in final position
  assert.deepEqual(arabicForms([...'ژاله']), ['iso', 'iso', 'ini', 'fin']);
  assert.deepEqual(arabicForms([...'بے']), ['ini', 'fin']);
});

test('Arabic and Persian digits draw like Latin digits, left to right', () => {
  const latin = band('2026');
  assert.deepEqual(band('٢٠٢٦'), latin);
  assert.deepEqual(band('۲۰۲۶'), latin);
  assert.deepEqual(unsupported('۱۴۰۵ ١٤٤٨'), []);
  // inside Arabic text the year still reads left to right
  assert.deepEqual(band('سنة ۲۰۲۶').cells.map((r) => r.slice(0, latin.w)), latin.cells);
});

test('SVG carries an accessible title for screen readers', () => {
  const svg = renderSVG(compose('  عمر '));
  assert.match(svg, /^<svg[^>]* role="img"[^>]*><title>عمر<\/title>/);
  assert.match(renderSVG(compose('A'), { title: 'Tom & "Jerry" <3' }), /<title>Tom &amp; &quot;Jerry&quot; &lt;3<\/title>/);
  const bare = renderSVG(compose('عمر'), { title: false });
  assert.ok(!bare.includes('<title>') && !bare.includes('role='));
});

test('every theme has a name and valid hex colours', () => {
  const hex = /^#[0-9a-f]{6}$/i;
  for (const [key, th] of Object.entries(THEMES)) {
    assert.ok(th.name, `${key} has no name`);
    for (const c of [th.bg, th.frame, ...th.palette]) assert.match(c, hex, `${key}: ${c}`);
    assert.ok(th.palette.length >= 1);
  }
  assert.ok('chinguetti' in THEMES);
});

test('a word too short for a pinwheel is not pushed off-centre', () => {
  for (const word of ['A', 'ب', 'لا']) {
    const c = compose(word, { frame: false });
    const right = Math.max(...c.cells.map((k) => k.x + k.s));
    const bottom = Math.max(...c.cells.map((k) => k.y + k.s));
    // the band is padded by one empty cell on every side
    assert.equal(c.size[0], right + 1, `${word}: canvas wider than the band`);
    assert.equal(c.size[1], bottom + 1, `${word}: canvas taller than the band`);
  }
});

test('layout sizes follow the band, and the frame adds a ring of 2 cells each side', () => {
  const b = compose('سلام', { layout: 'band', frame: false });
  const m = compose('سلام', { layout: 'mirror', frame: false });
  assert.equal(m.size[0], b.size[0]);
  assert.equal(m.size[1], b.size[1] * 2, 'mirror stacks the band twice');
  const t = compose('سلام', { layout: 'tile' });
  const s = compose('سلام', { layout: 'square', frame: false });
  assert.deepEqual(t.size, [s.size[0] * 3, s.size[1] * 3], 'tile is a 3×3 repeat without a frame');
  assert.equal(t.cells.length, s.cells.length * 9);
  for (const layout of ['square', 'band', 'mirror']) {
    const bare = compose('سلام', { layout, frame: false });
    const framed = compose('سلام', { layout });
    assert.deepEqual(framed.size, [bare.size[0] + 4, bare.size[1] + 4], layout);
    assert.deepEqual(framed.origin, [-2, -2], layout);
  }
});

test('unsupported lists characters that have no glyph, once each', async () => {
  const { unsupported } = await import('../src/core/index.js');
  assert.deepEqual(unsupported('عمر'), []);
  assert.deepEqual(unsupported('Kufi 2026'), []);
  assert.deepEqual(unsupported('Hi♥ Hi♥'), ['♥']);
  assert.deepEqual(unsupported('سلام ☃♥'), ['☃', '♥']);
  assert.deepEqual(unsupported('A-B.'), [], '- and . have glyphs');
  assert.deepEqual(unsupported('مُحَمَّد'), [], 'harakat are dropped on purpose, not reported');
});

test('rotate turns a matrix clockwise and four turns give it back', async () => {
  const { rotate } = await import('../src/core/index.js');
  const m = [[1, 2, 3], [4, 5, 6]]; // 2 rows × 3 columns
  assert.deepEqual(rotate(m, 1), [[4, 1], [5, 2], [6, 3]]);
  assert.deepEqual(rotate(m, 2), [[6, 5, 4], [3, 2, 1]]);
  assert.deepEqual(rotate(m, 4), m);
  assert.deepEqual(rotate(m, -1), rotate(m, 3), 'negative turns go anticlockwise');
  assert.deepEqual(rotate(m, 0), m);
});

test('a Latin run inside Arabic keeps its own left-to-right order', async () => {
  const { layoutItems } = await import('../src/core/index.js');
  const tokens = layoutItems('AB سلام').filter((it) => it.kind === 'glyph').map((it) => it.token);
  // visual order, left to right: the Arabic word (reversed) comes first, then "AB" unreversed
  assert.deepEqual(tokens, ['م', 'لا', 'س', 'A', 'B']);
});

test('renderSVG falls back to 1024 px for a width it cannot use', () => {
  const comp = compose('A');
  const size = (px) => renderSVG(comp, { px }).match(/ width="([^"]+)" height="([^"]+)"/).slice(1);
  const def = size(undefined);
  assert.equal(def[0], '1024');
  for (const bad of [-5, 0, 'abc', NaN, Infinity]) assert.deepEqual(size(bad), def, String(bad));
  assert.equal(size('512')[0], '512');
});

test('Arabic presentation forms (text copied from a PDF) are drawn like ordinary letters', () => {
  // ﻻ is U+FEFB, ﷲ is U+FDF2, ﺑﺴﻢ uses initial/medial/final presentation forms.
  assert.deepEqual(tokenize('ﻻ'), ['لا']);
  assert.deepEqual(unsupported('ﻻ ﷲ ﺑﺴﻢ'), []);
  const copied = compose('ﺑﺴﻢ', { layout: 'band' });
  const typed = compose('بسم', { layout: 'band' });
  assert.deepEqual(copied.size, typed.size);
  assert.equal(copied.cells.length, typed.cells.length);
});

test('invisible marks are dropped and the Persian ZWNJ stops a join', () => {
  // RLM/LRM around a word (common in pasted text) are not reported or drawn.
  assert.deepEqual(unsupported('\u200fعمر\u200e\ufeff'), []);
  assert.deepEqual(compose('\u200fعمر\u200e', { layout: 'band' }).cells, compose('عمر', { layout: 'band' }).cells);
  // می‌خواهم: the ZWNJ after ی ends the first part, so ی is final, not medial.
  assert.deepEqual(unsupported('می\u200cخواهم'), []);
  assert.deepEqual(arabicForms(tokenize('می\u200cخواهم')).slice(0, 3), ['ini', 'fin', null]);
  assert.deepEqual(arabicForms(tokenize('میخواهم')).slice(0, 2), ['ini', 'med']);
});

test('tile of a word too short for a pinwheel repeats without gaps', () => {
  const one = compose('ب', { layout: 'square', kashida: 0, frame: false });
  const t = compose('ب', { layout: 'tile', kashida: 0 });
  assert.deepEqual(t.size, [one.size[0] * 3, one.size[1] * 3]);
  assert.equal(t.cells.length, one.cells.length * 9);
});

test('renderSVG ignores a negative or non-numeric margin', () => {
  const c = compose('عمر');
  const vb = (svg) => /viewBox="([^"]+)"/.exec(svg)[1];
  const def = vb(renderSVG(c));
  for (const margin of [-50, 'abc', NaN, Infinity, null]) assert.equal(vb(renderSVG(c, { margin })), def, String(margin));
  assert.notEqual(vb(renderSVG(c, { margin: 0 })), def, 'margin 0 is still a tight crop');
});

test('renderSVG escapes theme colours and survives an empty palette', () => {
  const c = compose('عمر');
  const empty = renderSVG(c, { theme: { bg: '#000', palette: [], frame: '#fff' } });
  assert.doesNotMatch(empty, /undefined/);
  const bad = renderSVG(c, { theme: { bg: '#000" onload="x', palette: ['red'], frame: '#fff' } });
  assert.doesNotMatch(bad, /onload="/);
  assert.match(renderSVG(c, { theme: 'toString' }), /fill="#0d2252"/, 'an inherited name is not a theme');
});

test('a Latin phrase inside Arabic text keeps its word order', () => {
  const order = (t) => layoutItems(t).map((i) => (i.kind === 'space' ? '_' : i.token)).join('');
  assert.equal(order('مرحبا Hello World'), 'Hello_World_ابحرم');
  assert.equal(order('عام 2026 AD'), '2026_AD_ماع');
  assert.equal(order('Hi عمر'), 'رمع_Hi');
});

test('a run of spaces, a tab or a line break makes one word gap', () => {
  const one = band('عمر علي').w;
  assert.equal(band('عمر   علي').w, one);
  assert.equal(band('عمر\t علي').w, one);
  assert.equal(band('Omar\nAli').w, band('Omar Ali').w);
});

test('compose takes a number as its digits and a missing word as empty', () => {
  assert.deepEqual(compose(2026, { layout: 'band' }).cells, compose('2026', { layout: 'band' }).cells);
  assert.equal(compose(null).empty, true);
  assert.equal(compose(undefined).empty, true);
  assert.equal(compose(undefined).text, '');
});

test('Maghrebi letters (ڭ ݣ ڨ ڧ ڢ) are drawn with the rasm of their base letter', () => {
  assert.deepEqual(unsupported('ڭ ݣ ڨ ڧ ڢ'), []);
  assert.deepEqual(show(band('ݣال')), show(band('كال')), 'ݣ is drawn like ك');
  assert.deepEqual(show(band('ڨلب')), show(band('قلب')), 'ڨ is drawn like ق');
  assert.deepEqual(show(band('ڢم')), show(band('فم')), 'ڢ is drawn like ف');
  // A word of Arabic Supplement letters alone is still laid out right to left.
  assert.deepEqual(show(band('ݣݣ')), show(band('كك')));
});

test('accented Latin letters use the glyph of their base letter', () => {
  assert.deepEqual(show(band('Café')), show(band('CAFE')));
  assert.deepEqual(show(band('Ñoño')), show(band('NONO')));
  assert.deepEqual(show(band('Ça')), show(band('CA')));
  assert.deepEqual(unsupported('Crème brûlée'), []);
  // decomposed input (e + combining acute) is the same as the composed letter
  assert.deepEqual(show(band('Cafe\u0301')), show(band('CAFE')));
});

test('! ? and the Arabic ؟ have glyphs, and ؟ ends an Arabic word on its left', () => {
  assert.deepEqual(unsupported('Hello! Why? كيف؟'), []);
  const q = show(band('?')), aq = show(band('؟'));
  assert.deepEqual(aq, q.map((r) => [...r].reverse().join('')), '؟ mirrors ?');
  // In right-to-left text the question mark comes after the word, so on its left.
  const rows = show(band('كيف؟'));
  assert.equal(rows[0].slice(0, 5), '#####');
  assert.equal(rows[5].slice(0, 5), '.....');
});

test(', : ; and the Arabic ، ؛ have glyphs', () => {
  assert.deepEqual(unsupported('Nouakchott, 2026: yes; نواكشوط، نعم؛'), []);
  assert.deepEqual(show(band('،')), show(band(',')));
  assert.deepEqual(show(band('؛')), show(band(';')));
  // a comma sits on the baseline like a full stop, one cell taller
  assert.deepEqual(show(band(',')).map((r) => r === '#'), [false, false, false, false, false, true, true]);
});

test('a neon logo names its glow filter after its blur, so two logos on one page keep their own', () => {
  const small = renderSVG(compose('عمر', { layout: 'band' }), { theme: 'neon' });
  const big = renderSVG(compose('عمر', { depth: 3 }), { theme: 'neon' });
  const id = (svg) => /<filter id="([^"]+)"/.exec(svg)[1];
  assert.notEqual(id(small), id(big));
  for (const svg of [small, big]) {
    assert.ok(svg.includes(`filter="url(#${id(svg)})"`), 'cells use the filter defined in the same SVG');
    assert.ok(!svg.includes('url(#glow)'));
  }
  // the same design gives the same id, so re-exports stay identical
  assert.equal(id(renderSVG(compose('عمر', { depth: 3 }), { theme: 'neon' })), id(big));
});

test('an animated logo shows at once, finished, when the viewer asks for reduced motion', () => {
  const svg = renderSVG(compose('KUFI'), { animate: true });
  const m = /@media \(prefers-reduced-motion:reduce\)\{([^}]*\})\}/.exec(svg);
  assert.ok(m, 'has a reduced-motion rule');
  assert.match(m[1], /animation:none/);
  assert.match(m[1], /opacity:1/, 'cells start at opacity 0, so they must be shown again');
  assert.ok(!renderSVG(compose('KUFI')).includes('prefers-reduced-motion'), 'still images need no rule');
});

test('Urdu ھ, Kurdish and Uyghur waws, ې ۍ and ڥ are drawn by the rasm of their base letter', () => {
  assert.deepEqual(unsupported('بھائی ۆ ۇ ۈ ۋ ۉ ې ۍ ڥ'), []);
  assert.deepEqual(show(band('بھب')), show(band('بهب')), 'ھ joins on both sides like ه');
  assert.deepEqual(show(band('كۆر')), show(band('كور')), 'ۆ is a waw that does not join the next letter');
  assert.deepEqual(show(band('بېب')), show(band('بيب')), 'ې joins on both sides like ي');
  assert.deepEqual(show(band('بۍ')), show(band('بي')), 'ۍ ends a word like ي');
  assert.deepEqual(arabicForms(tokenize('ۍب')), ['iso', 'iso'], 'ۍ does not join the letter after it');
  assert.deepEqual(show(band('ڥم')), show(band('فم')));
});

test("an apostrophe (' ’ ʼ) is drawn at the top of the band", () => {
  assert.deepEqual(unsupported("O'Neil Qur’an Hawaiʼi"), []);
  const rows = show(band("'"));
  assert.deepEqual(rows, ['#', '#', '.', '.', '.', '.', '.']);
  assert.deepEqual(show(band('O’NEIL')), show(band("O'NEIL")));
  assert.deepEqual(show(band('OʼNEIL')), show(band("O'NEIL")));
  // it takes a column of its own, so the name is wider than without it
  assert.ok(band("O'NEIL").w > band('ONEIL').w);
});

test('the Urdu full stop ۔ and the Arabic number separators ٫ ٬ have glyphs', () => {
  assert.deepEqual(unsupported('ہے۔ ٣٫٥ ١٬٠٠٠'), []);
  assert.deepEqual(show(band('۔')), show(band('.')));
  assert.deepEqual(show(band('٫')), show(band(',')));
  assert.deepEqual(show(band('٬')), show(band(',')));
  // a number keeps its separator: three digits, one mark
  assert.equal(band('٣٫٥').w, band('3,5').w);
});

test('ß, Œ, Æ and the Latin ligatures are drawn as the letters they stand for', () => {
  assert.deepEqual(unsupported('Straße Œuvre Æsop ﬁne ﬂow'), []);
  assert.deepEqual(show(band('Straße')), show(band('STRASSE')));
  assert.deepEqual(show(band('STRAẞE')), show(band('STRASSE')));
  assert.deepEqual(show(band('Œuvre')), show(band('OEUVRE')));
  assert.deepEqual(show(band('cœur')), show(band('COEUR')));
  assert.deepEqual(show(band('Æsop')), show(band('AESOP')));
  assert.deepEqual(show(band('ﬁne')), show(band('FINE')));
  assert.deepEqual(show(band('ﬃ')), show(band('FFI')));
});

test('letters with a stroke (Ł Ø Đ Ħ Ŧ) use their base letter, and Þ ð are TH and D', () => {
  assert.deepEqual(unsupported('Łódź Øresund Đorđe Ħamrun Ŧ ø ł ħ ŧ Þór Ðð þ'), []);
  assert.deepEqual(show(band('Łódź')), show(band('LODZ')));
  assert.deepEqual(show(band('Øresund')), show(band('ORESUND')));
  assert.deepEqual(show(band('Đorđe')), show(band('DORDE')));
  assert.deepEqual(show(band('Ħamrun')), show(band('HAMRUN')));
  assert.deepEqual(show(band('Þór')), show(band('THOR')));
  assert.deepEqual(show(band('Óðinn')), show(band('ODINN')));
});

test('full-width letters, digits and marks are drawn like the ordinary ones', () => {
  assert.deepEqual(unsupported('ＫＵＦＩ　２０２６！'), []);
  assert.deepEqual(show(band('ＫＵＦＩ')), show(band('KUFI')));
  assert.deepEqual(show(band('ｏｍａｒ')), show(band('OMAR')));
  assert.deepEqual(show(band('２０２６')), show(band('2026')));
  // the full-width space is a word gap like any other space
  assert.deepEqual(show(band('ＡＢ　Ｃ')), show(band('AB C')));
});

test('dashes, the minus sign and the ellipsis have glyphs', () => {
  assert.deepEqual(unsupported('2020–2026 Omar — Kufi −5 wait…'), []);
  for (const d of '‐‑‒–−') assert.deepEqual(show(band(`A${d}B`)), show(band('A-B')), `${d} is drawn as -`);
  assert.deepEqual(show(band('—')), [...Array(6).fill('.....'), '#####']);
  assert.ok(band('A—B').w > band('A-B').w, 'the em dash is longer than the hyphen');
  assert.deepEqual(show(band('…'))[6], '#.#.#');
});

test('Kurdish ڵ ڕ ێ ە and the Urdu ۃ are drawn by the rasm of their base letter', () => {
  assert.deepEqual(unsupported('کوردە گوڵ ڕۆژ نێو ۃ'), []);
  assert.deepEqual(show(band('گوڵ')), show(band('گول')), 'ڵ is a lam');
  assert.deepEqual(show(band('بڵب')), show(band('بلب')), 'ڵ joins on both sides like ل');
  assert.deepEqual(show(band('ڕۆژ')), show(band('رۆژ')), 'ڕ is a reh');
  assert.deepEqual(show(band('نێو')), show(band('نيو')), 'ێ joins like ي');
  assert.deepEqual(arabicForms(tokenize('بەب')), ['ini', 'fin', 'iso'], 'ە joins the letter before it only');
  assert.deepEqual(arabicForms(tokenize('بڕب')), ['ini', 'fin', 'iso'], 'ڕ does not join the letter after it');
  assert.deepEqual(show(band('بۃ')), show(band('بة')));
});

test('brackets and guillemets have glyphs and turn round in Arabic text', () => {
  assert.deepEqual(unsupported('(Omar) [2026] {x} «عمر»'), []);
  const order = (t) => layoutItems(t).filter((it) => it.kind === 'glyph').map((it) => it.token);
  const first = (t) => show(band(t)).map((row) => row.slice(0, 2));
  // (عمر): the opening bracket is the rightmost glyph, drawn facing left, so
  // the word reads (رمع) on the page and not )رمع(.
  assert.deepEqual(order('(عمر)'), ['(', 'ر', 'م', 'ع', ')']);
  assert.deepEqual(first('(عمر)'), first('('), 'the leftmost glyph looks like "("');
  // «عمر» reads the same way round as the bracket.
  assert.deepEqual(show(band('«عمر»')).map((r) => r.slice(0, 4)), show(band('«')).map((r) => r.slice(0, 4)));
  // A year in brackets after an Arabic word keeps its digits and brackets in order.
  assert.deepEqual(order('عمر (2026)'), ['(', '2', '0', '2', '6', ')', 'ر', 'م', 'ع']);
  assert.deepEqual(first('عمر (2026)'), first('('));
  // Latin text keeps its brackets as typed, and a comma between Latin words stays with them.
  assert.deepEqual(order('(Omar)'), ['(', 'O', 'm', 'a', 'r', ')']);
  assert.deepEqual(order('مرحبا Hello, World'), ['H', 'e', 'l', 'l', 'o', ',', 'W', 'o', 'r', 'l', 'd', 'ا', 'ب', 'ح', 'ر', 'م']);
});

test('angle brackets and single guillemets have glyphs and turn round in Arabic text', () => {
  assert.deepEqual(unsupported('<Omar> ‹kufi› <عمر> ‹عمر›'), []);
  const order = (t) => layoutItems(t).filter((it) => it.kind === 'glyph').map((it) => it.token);
  assert.deepEqual(order('<عمر>'), ['<', 'ر', 'م', 'ع', '>']);
  assert.deepEqual(order('‹عمر›'), ['‹', 'ر', 'م', 'ع', '›']);
  assert.deepEqual(order('<Omar>'), ['<', 'O', 'm', 'a', 'r', '>']);
  // The leftmost glyph of <عمر> is drawn as "<", opening towards the word.
  const first = (t, n) => show(band(t)).map((row) => row.slice(0, n));
  assert.deepEqual(first('<عمر>', 3), first('<', 3));
  assert.deepEqual(first('‹عمر›', 2), first('‹', 2));
  for (const c of '<>‹›') assert.equal(band(c).h, HEIGHT, `${c} is one band high`);
});

test('the degree sign has a glyph, and № ℃ ℉ are drawn as No, °C and °F', () => {
  assert.deepEqual(unsupported('35° 45°N № 7 ℃ ℉'), []);
  assert.deepEqual(show(band('№7')), show(band('No7')));
  assert.deepEqual(show(band('40℃')), show(band('40°C')));
  assert.deepEqual(show(band('℉')), show(band('°F')));
  // ° sits at the top of the band, like an apostrophe.
  assert.ok(show(band('°'))[0].includes('#'));
  assert.ok(!show(band('°'))[HEIGHT - 1].includes('#'));
});

test('& @ # % ٪ + = / * have glyphs that fit the band', () => {
  assert.deepEqual(unsupported('AT&T @vallomar #كوفي 100% ٥٠٪ 1+1=2 24/7 5*'), []);
  for (const c of '&@#%٪+=/*') {
    const b = band(c);
    assert.equal(b.h, HEIGHT, `${c} is one band high`);
    assert.ok(b.cells.flat().some(Boolean), `${c} draws something`);
  }
  assert.deepEqual(show(band('٪')), show(band('%')), '٪ is drawn as %');
  // In Arabic, ٥٠٪ shows the sign on the left of the digits; 50% keeps it on the right.
  assert.deepEqual(show(band('٥٠٪')), show(band('%50')));
  assert.deepEqual(show(band('خصم 50%')).map((r) => r.slice(0, band('50%').w)), show(band('50%')));
  assert.notDeepEqual(show(band('+')), show(band('-')), '+ is not a hyphen');
});

test('straight and curly quotation marks hang from the top of the band', () => {
  assert.deepEqual(unsupported('"Kufi" “Kufi” „Kufi“ ‘Kufi’ `x`'), []);
  for (const q of '“”„') assert.deepEqual(show(band(q)), show(band('"')), `${q} is drawn as "`);
  for (const q of '‘`') assert.deepEqual(show(band(q)), show(band("'")), `${q} is drawn as '`);
  assert.deepEqual(show(band('"')).slice(0, 2), ['#.#', '#.#']);
  assert.ok(show(band('"')).slice(2).every((r) => r === '...'), 'nothing below the top two rows');
});

test('the currency signs $ € £ ¥ have glyphs of their own', () => {
  assert.deepEqual(unsupported('$5 10€ £20 ¥100'), []);
  const shapes = [...'$€£¥'].map((c) => show(band(c)).join('/'));
  assert.equal(new Set(shapes).size, 4, 'each sign looks different');
  for (const c of '$€£¥') assert.equal(band(c).h, HEIGHT, `${c} is one band high`);
  assert.notDeepEqual(show(band('$')), show(band('S')), '$ is not an S');
  assert.notDeepEqual(show(band('€')), show(band('E')), '€ is not an E');
});

test('the Spanish marks ¡ and ¿ are ! and ? turned upside down', () => {
  assert.deepEqual(unsupported('¡Hola! ¿Qué?'), []);
  const flip = (rows) => [...rows].reverse().map((r) => [...r].reverse().join(''));
  assert.deepEqual(show(band('¡')), flip(show(band('!'))));
  assert.deepEqual(show(band('¿')), flip(show(band('?'))));
});

test('× and ÷ sit on the middle line, like + and =', () => {
  assert.deepEqual(unsupported('3×3 10÷2'), []);
  const middle = (c) => show(band(c)).findIndex((r) => r.replace(/\./g, '').length === r.length);
  for (const c of '×÷') {
    assert.equal(band(c).h, HEIGHT, `${c} is one band high`);
    assert.ok(!show(band(c))[HEIGHT - 1].includes('#'), `${c} does not sit on the baseline`);
  }
  // The bar of ÷ is on the same row as the bar of +.
  assert.equal(middle('÷'), middle('+'));
  assert.notDeepEqual(show(band('×')), show(band('X')), '× is not the letter X');
});

test('the middle dot and the bullet sit above the baseline, unlike a full stop', () => {
  assert.deepEqual(unsupported('Omar · 2026 • Kufi col·lecció'), []);
  for (const c of '·•') {
    assert.equal(band(c).h, HEIGHT, `${c} is one band high`);
    assert.ok(!show(band(c))[HEIGHT - 1].includes('#'), `${c} does not sit on the baseline`);
  }
  assert.ok(show(band('.'))[HEIGHT - 1].includes('#'), 'a full stop does');
  assert.equal(band('•').w, 2, 'the bullet is bigger than the dot');
});

test('every printable ASCII character has a glyph', () => {
  const ascii = Array.from({ length: 0x7e - 0x21 + 1 }, (_, i) => String.fromCharCode(0x21 + i)).join('');
  assert.deepEqual(unsupported(ascii), []);
  assert.deepEqual(unsupported('@omar_dev C:\\kufi a|b 2^8 ~5'), []);
  // \ is / turned round, and _ is not the hyphen.
  assert.deepEqual(show(band('\\')), show(band('/')).map((r) => [...r].reverse().join('')));
  assert.notDeepEqual(show(band('_')), show(band('-')));
  assert.ok(show(band('_'))[HEIGHT - 1].includes('#'), '_ sits on the baseline');
  assert.ok(!show(band('^'))[HEIGHT - 1].includes('#'), '^ hangs from the top');
});

test('the brand marks © ® ™ are drawn', () => {
  assert.deepEqual(unsupported('Kufi© Murabba® Logo™'), []);
  for (const c of '©®') assert.equal(band(c).h, HEIGHT, `${c} is full band height`);
  assert.notDeepEqual(show(band('©')), show(band('®')));
  assert.ok(!show(band('™'))[HEIGHT - 1].includes('#'), '™ hangs from the top');
});

test('the Urdu letters with a hamza above, ۓ and ۂ, are ے and ہ', () => {
  // Typed as ے or ہ followed by a separate hamza mark, NFC makes one letter.
  assert.deepEqual(unsupported('سوۓ خانۂ کعبہ'), []);
  assert.deepEqual(unsupported('سوے\u0654 خانہ\u0654'), []);
  assert.deepEqual(show(band('سوۓ')), show(band('سوے')));
  assert.deepEqual(show(band('خانۂ')), show(band('خانہ')));
  // ۓ never joins the letter after it, like ے.
  assert.deepEqual(arabicForms([...'بۓب']), ['ini', 'fin', 'iso']);
});

test('Pashto and Sindhi letters are drawn with the rasm of their base letter', () => {
  assert.deepEqual(unsupported('ټ ځ څ ډ ړ ږ ښ ګ ڼ ڪ ڦ ڄ ڃ ٻ ڀ ڏ ڌ ڊ ڍ ڳ ڱ ڻ ٺ ٽ ٿ ڇ'), []);
  assert.deepEqual(show(band('پښتو')), show(band('پستو')));
  assert.deepEqual(show(band('ڪراچي')), show(band('كراچي')));
  // The dal and reh letters never join the letter after them.
  assert.deepEqual(arabicForms([...'بډب']), ['ini', 'fin', 'iso']);
  assert.deepEqual(arabicForms([...'بړب']), ['ini', 'fin', 'iso']);
});

test('superscript and subscript digits and fractions are drawn as ordinary digits', () => {
  assert.deepEqual(unsupported('m² km³ H₂O CO₂ ¹⁰⁰ ½ ¼ ¾ ⅓ ⅛'), []);
  assert.deepEqual(show(band('H₂O')), show(band('H2O')));
  assert.deepEqual(show(band('m²')), show(band('m2')));
  assert.deepEqual(show(band('½')), show(band('1/2')));
  assert.deepEqual(tokenize('CO₂'), ['C', 'O', '2']);
});

test('the dotless beh, feh and qaf (ٮ ڡ ٯ) are drawn with the rasm of ب ف ق', () => {
  assert.deepEqual(unsupported('ٮ ڡ ٯ'), []);
  assert.deepEqual(show(band('ٮٮٮ')), show(band('ببب')));
  assert.deepEqual(show(band('ڡڡڡ')), show(band('ففف')));
  assert.deepEqual(show(band('ٯٯٯ')), show(band('ققق')));
});

test('the per mille signs ‰ ؉ and the Arabic star ٭ are drawn', () => {
  assert.deepEqual(unsupported('5‰ ٥؉ ٭عمر٭'), []);
  assert.deepEqual(show(band('؉')), show(band('‰')));
  assert.notDeepEqual(show(band('‰')), show(band('%')));
  assert.ok(band('‰').w > band('%').w, '‰ is % with one more square');
  assert.deepEqual(show(band('٭')), show(band('*')));
});
