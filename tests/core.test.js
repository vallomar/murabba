import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compose, renderSVG, THEMES, band, tokenize, arabicForms, ARABIC, LATIN, HEIGHT } from '../src/core/index.js';
import { toMatrix } from '../src/core/glyphs.js';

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
