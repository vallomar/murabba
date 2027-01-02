// Square Kufic glyph set.
//
// Every glyph lives on a strict grid: strokes are 1 cell wide and the empty
// space between strokes is 1 cell — the rule that gives square Kufic its look.
// Rows are written top to bottom and bottom-aligned to a 7-row band; row 6 is
// the baseline that joining letters share. "#" = ink, "." = empty.
//
// Arabic letters are drawn as the rasm (no dots), as in classical square Kufic.
// Forms: iso = isolated, ini = initial, med = medial, fin = final.

export const HEIGHT = 7;
export const BASELINE = HEIGHT - 1;

const T = (...rows) => rows; // tiny helper for readability

// ---------------------------------------------------------------- shapes
const S = {
  tall: T('#', '#', '#', '#', '#', '#', '#'),
  tooth: T('#', '#', '#'),
  baIso: T('#....', '#....', '#####'),
  nunIso: T('#...#', '#...#', '#####'),
  yaIso: T('#####', '#....', '#####'),
  haIni: T('###', '#..', '#..', '#..', '###'),
  haIso: T('###..', '#....', '#....', '#....', '#####'),
  dal: T('###', '..#', '..#', '..#', '..#'),
  ra: T('..#', '..#', '###'),
  sinIni: T('#.#.#', '#.#.#', '#####'),
  sinIso: T('#...#.#.#', '#...#.#.#', '#########'),
  sadIni: T('#####', '#...#', '#####'),
  sadIso: T('#.#####', '#.#...#', '#######'),
  ta: T('#....', '#....', '#....', '#....', '#####', '#...#', '#####'),
  ainIni: T('#.#', '#.#', '###'),
  ainIso: T('..#.#', '..#.#', '..###', '..#..', '#####'),
  faIni: T('###', '#.#', '###', '.#.', '###'),
  faIso: T('..###', '..#.#', '..###', '...#.', '#####'),
  qafIso: T('..###', '..#.#', '..###', '#..#.', '#####'),
  kafIni: T('#####', '#....', '#....', '#....', '#....', '#....', '#####'),
  kafIso: T('#####', '#....', '#.##.', '#....', '#....', '#....', '#####'),
  lamIso: T('....#', '....#', '....#', '....#', '#...#', '#...#', '#####'),
  lamAlef: T('#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '#####'),
  mimIni: T('###', '#.#', '###'),
  mimIso: T('#.###', '#.#.#', '#####'),
  hehIni: T('#..', '#..', '###', '#.#', '###'),
  hehMed: T('###', '#.#', '###', '#.#', '###'),
  hehIso: T('..#', '..#', '###', '#.#', '###'),
  waw: T('..###', '..#.#', '#####'),
  hamza: T('##.', '#..', '###'),
  tatweel: T('##'),
};

const all = (g) => ({ iso: g, ini: g, med: g, fin: g });
const pair = (joined, alone) => ({ iso: alone, fin: alone, ini: joined, med: joined });

export const ARABIC = {
  'ا': all(S.tall), 'أ': all(S.tall), 'إ': all(S.tall), 'آ': all(S.tall), 'ٱ': all(S.tall),
  'ب': pair(S.tooth, S.baIso), 'ت': pair(S.tooth, S.baIso), 'ث': pair(S.tooth, S.baIso),
  'ن': pair(S.tooth, S.nunIso),
  'ي': pair(S.tooth, S.yaIso), 'ى': pair(S.tooth, S.yaIso), 'ئ': pair(S.tooth, S.yaIso),
  'ج': pair(S.haIni, S.haIso), 'ح': pair(S.haIni, S.haIso), 'خ': pair(S.haIni, S.haIso),
  'د': all(S.dal), 'ذ': all(S.dal),
  'ر': all(S.ra), 'ز': all(S.ra),
  'س': pair(S.sinIni, S.sinIso), 'ش': pair(S.sinIni, S.sinIso),
  'ص': pair(S.sadIni, S.sadIso), 'ض': pair(S.sadIni, S.sadIso),
  'ط': all(S.ta), 'ظ': all(S.ta),
  'ع': pair(S.ainIni, S.ainIso), 'غ': pair(S.ainIni, S.ainIso),
  'ف': pair(S.faIni, S.faIso), 'ڤ': pair(S.faIni, S.faIso),
  'ق': pair(S.faIni, S.qafIso),
  'ك': pair(S.kafIni, S.kafIso), 'ک': pair(S.kafIni, S.kafIso), 'گ': pair(S.kafIni, S.kafIso),
  'ل': pair(S.tall, S.lamIso),
  'م': pair(S.mimIni, S.mimIso),
  'ه': { ini: S.hehIni, med: S.hehMed, fin: S.hehIso, iso: S.hehIso },
  'ة': all(S.hehIso),
  'و': all(S.waw), 'ؤ': all(S.waw),
  'ء': all(S.hamza),
  'ـ': all(S.tatweel),
  'لا': all(S.lamAlef),

  // Persian & Urdu letters. Without dots they share the rasm of a base letter,
  // so they reuse its shapes (پ = ب, چ = ج, ژ = ز, ٹ = ت, ڈ = د, ڑ = ر).
  'پ': pair(S.tooth, S.baIso), 'ٹ': pair(S.tooth, S.baIso),
  'چ': pair(S.haIni, S.haIso),
  'ژ': all(S.ra), 'ڑ': all(S.ra),
  'ڈ': all(S.dal),
  'ی': pair(S.tooth, S.yaIso), // Persian yeh (U+06CC), the common Persian/Urdu ی
  'ں': pair(S.tooth, S.nunIso), // Urdu noon ghunna
  'ہ': { ini: S.hehIni, med: S.hehMed, fin: S.hehIso, iso: S.hehIso }, // heh goal
  'ۀ': all(S.hehIso),
  'ے': all(S.yaIso), // Urdu yeh barree: only ever final or isolated
  // The Urdu letters with a hamza above, ۓ (as in سوۓ or جاۓ) and ۂ (the izafat
  // of خانۂ کعبہ): NFC turns ے or ہ typed with a separate hamza into these, so
  // they drew nothing. Without the mark they are ے and ہ.
  'ۓ': all(S.yaIso),
  'ۂ': { ini: S.hehIni, med: S.hehMed, fin: S.hehIso, iso: S.hehIso },

  // Maghrebi letters, as written in Morocco, Algeria, Tunisia and Mauritania
  // (Hassaniya): the "g" letters ڭ and ݣ share the rasm of kaf, ڨ and the
  // Maghrebi qaf ڧ that of qaf, and the Maghrebi feh ڢ that of feh.
  'ڭ': pair(S.kafIni, S.kafIso), 'ݣ': pair(S.kafIni, S.kafIso),
  'ڨ': pair(S.faIni, S.qafIso), 'ڧ': pair(S.faIni, S.qafIso),
  'ڢ': pair(S.faIni, S.faIso),

  // More letters of Urdu, Kurdish, Uyghur and Pashto, again by their rasm:
  // the Urdu "do-chashmi" heh ھ (بھائی) takes the forms of ه; the waws with
  // marks (ۆ ۇ ۈ ۋ ۉ) are و; ې and ۍ are ي; the Kurdish ڤ written as ڥ is ف.
  'ھ': { ini: S.hehIni, med: S.hehMed, fin: S.hehIso, iso: S.hehIso },
  'ۆ': all(S.waw), 'ۇ': all(S.waw), 'ۈ': all(S.waw), 'ۋ': all(S.waw), 'ۉ': all(S.waw),
  'ې': pair(S.tooth, S.yaIso),
  'ۍ': all(S.yaIso), // Pashto: joins only to the letter before it
  'ڥ': pair(S.faIni, S.faIso),

  // Kurdish (Sorani) letters, again by their rasm: ڵ is a lam, ڕ a reh and ێ a
  // yeh, each with a small mark; ە (the vowel e, as in کوردە) is a heh that only
  // ever joins the letter before it. The Urdu teh marbuta goal ۃ is drawn like ة.
  'ڵ': pair(S.tall, S.lamIso),
  'ڕ': all(S.ra),
  'ێ': pair(S.tooth, S.yaIso),
  'ە': all(S.hehIso),
  'ۃ': all(S.hehIso),

  // Pashto and Sindhi letters, by their rasm like the others: the teh, beh and
  // noon shapes (ټ ٻ ڀ ٺ ٽ ٿ, and ڻ ڼ, which are noon), the hah shape (ځ څ ڄ ڃ
  // ڇ), dal (ډ ڊ ڌ ڍ ڏ), reh (ړ ږ), seen (ښ), kaf (ګ ڪ ڳ ڱ) and feh (ڦ).
  ...Object.fromEntries([
    ...[...'ټٻڀٺٽٿ'].map((c) => [c, pair(S.tooth, S.baIso)]),
    ...[...'ڻڼ'].map((c) => [c, pair(S.tooth, S.nunIso)]),
    ...[...'ځڅڄڃڇ'].map((c) => [c, pair(S.haIni, S.haIso)]),
    ...[...'ډڊڌڍڏ'].map((c) => [c, all(S.dal)]),
    ...[...'ړږ'].map((c) => [c, all(S.ra)]),
    ['ښ', pair(S.sinIni, S.sinIso)],
    ...[...'ګڪڳڱ'].map((c) => [c, pair(S.kafIni, S.kafIso)]),
    ['ڦ', pair(S.faIni, S.faIso)],
  ]),

  // The dotless letters ٮ (beh), ڡ (feh) and ٯ (qaf), as the earliest Kufic
  // Qurans wrote every letter, before dots were added; the Maghrebi hand still
  // writes a final qaf and feh without them. Dots are never drawn here, so each
  // is the rasm of its dotted letter.
  'ٮ': pair(S.tooth, S.baIso),
  'ڡ': pair(S.faIni, S.faIso),
  'ٯ': pair(S.faIni, S.qafIso),
};

// Letters that never connect to the following letter.
export const RIGHT_JOINING = new Set([...'اأإآٱدذرزوؤةژڈڑۀےۓۆۇۈۋۉۍڕەۃډڊڌڍڏړږ', 'لا']);
export const NON_JOINING = new Set(['ء']);

// ---------------------------------------------------------------- Latin & digits
export const LATIN = {
  A: T('#####', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'),
  B: T('#####', '#...#', '#...#', '####.', '#...#', '#...#', '#####'),
  C: T('#####', '#....', '#....', '#....', '#....', '#....', '#####'),
  D: T('####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'),
  E: T('#####', '#....', '#....', '####.', '#....', '#....', '#####'),
  F: T('#####', '#....', '#....', '####.', '#....', '#....', '#....'),
  G: T('#####', '#....', '#....', '#.###', '#...#', '#...#', '#####'),
  H: T('#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'),
  I: T('###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'),
  J: T('....#', '....#', '....#', '....#', '#...#', '#...#', '#####'),
  K: T('#...#', '#...#', '#.###', '#.#..', '#.###', '#...#', '#...#'),
  L: T('#....', '#....', '#....', '#....', '#....', '#....', '#####'),
  M: T('#####', '#.#.#', '#.#.#', '#.#.#', '#.#.#', '#.#.#', '#.#.#'),
  N: T('#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#'),
  O: T('#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####'),
  P: T('#####', '#...#', '#...#', '#####', '#....', '#....', '#....'),
  Q: T('#####', '#...#', '#...#', '#...#', '#.###', '#.#.#', '###.#'),
  R: T('#####', '#...#', '#...#', '####.', '#...#', '#...#', '#...#'),
  S: T('#####', '#....', '#....', '#####', '....#', '....#', '#####'),
  T: T('#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'),
  U: T('#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '#####'),
  V: T('#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'),
  W: T('#.#.#', '#.#.#', '#.#.#', '#.#.#', '#.#.#', '#.#.#', '#####'),
  X: T('#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'),
  Y: T('#...#', '#...#', '#...#', '#####', '..#..', '..#..', '..#..'),
  Z: T('#####', '....#', '....#', '#####', '#....', '#....', '#####'),
  0: T('#####', '#...#', '#...#', '#.#.#', '#...#', '#...#', '#####'),
  1: T('##.', '.#.', '.#.', '.#.', '.#.', '.#.', '###'),
  2: T('#####', '....#', '....#', '#####', '#....', '#....', '#####'),
  3: T('#####', '....#', '....#', '.####', '....#', '....#', '#####'),
  4: T('#...#', '#...#', '#...#', '#####', '....#', '....#', '....#'),
  5: T('#####', '#....', '#....', '#####', '....#', '....#', '#####'),
  6: T('#####', '#....', '#....', '#####', '#...#', '#...#', '#####'),
  7: T('#####', '....#', '....#', '....#', '....#', '....#', '....#'),
  8: T('#####', '#...#', '#...#', '#####', '#...#', '#...#', '#####'),
  9: T('#####', '#...#', '#...#', '#####', '....#', '....#', '#####'),
  '-': T('###'),
  '.': T('#'),
  ',': T('#', '#'),
  ':': T('#', '.', '.', '#'),
  '!': T('#', '#', '#', '#', '#', '.', '#'),
  '?': T('#####', '....#', '....#', '..###', '..#..', '.....', '..#..'),
  // The Arabic question mark faces the other way, as it does in print.
  '؟': T('#####', '#....', '#....', '###..', '..#..', '.....', '..#..'),
};

// The Spanish opening marks ¡ and ¿ (¡Hola!, ¿Qué?) are ! and ? turned upside down.
LATIN['¡'] = [...LATIN['!']].reverse();
LATIN['¿'] = [...LATIN['?']].reverse().map((row) => [...row].reverse().join(''));

// The Arabic comma and semicolon (، ؛) use the same shapes as , and ;
// at this size, one cell wide, there is no way to turn them round.
LATIN['،'] = LATIN[','];
LATIN[';'] = T('#', '.', '.', '#', '#');
LATIN['؛'] = LATIN[';'];

// An apostrophe hangs from the top of the band (O'NEIL, QUR'AN); the curly one
// (’) that phones and word processors type, and the letter apostrophe ʼ, too.
LATIN["'"] = T('#', '#', '.', '.', '.', '.', '.');
LATIN['’'] = LATIN["'"];
LATIN['ʼ'] = LATIN["'"];
// Quotation marks: straight and curly double quotes ("Kufi", “Kufi”, „Kufi“)
// hang from the top like the apostrophe; the opening single quote ‘ and the
// backtick are drawn as an apostrophe.
LATIN['"'] = T('#.#', '#.#', '...', '...', '...', '...', '...');
for (const q of '“”„‟″') LATIN[q] = LATIN['"'];
for (const q of '‘‛`′') LATIN[q] = LATIN["'"];

// The Urdu full stop ۔ ends a sentence like "."; the Arabic decimal and
// thousands separators (٫ ٬), used in numbers such as ٣٫٥ or ١٬٠٠٠, are drawn
// as a comma, the closest mark at one cell wide.
LATIN['۔'] = LATIN['.'];
LATIN['٫'] = LATIN[','];
LATIN['٬'] = LATIN[','];

// Dashes: the hyphen-like ones (‐ ‑ ‒ – and the minus sign −) are drawn as "-";
// the long em dash — (and the horizontal bar ―) is a longer bar, as in "Omar — 2026".
// The ellipsis … is three dots with the usual one-cell gaps.
for (const d of '‐‑‒–−') LATIN[d] = LATIN['-'];
LATIN['—'] = T('#####');
LATIN['―'] = LATIN['—'];
LATIN['…'] = T('#.#.#');

// The middle dot · and the bullet • separate words on one line (Omar · 2026,
// Kufi • Logo) and join Catalan l·l; both sit on the middle row, not the baseline.
LATIN['·'] = T('#', '.', '.', '.');
LATIN['•'] = T('##', '##', '..', '..', '..');
LATIN['∙'] = LATIN['·'];

// Brackets and parentheses, full band height so they hold a whole word, and the
// guillemets « » used as quotation marks in Arabic and French, at mid-height.
// In Arabic text they are mirrored, as Unicode asks (shape.js MIRROR): the "("
// that opens (عمر) is drawn on its right side, facing left.
LATIN['('] = T('.#', '#.', '#.', '#.', '#.', '#.', '.#');
LATIN[')'] = T('#.', '.#', '.#', '.#', '.#', '.#', '#.');
LATIN['['] = T('##', '#.', '#.', '#.', '#.', '#.', '##');
LATIN[']'] = T('##', '.#', '.#', '.#', '.#', '.#', '##');
LATIN['{'] = T('.##', '.#.', '.#.', '##.', '.#.', '.#.', '.##');
LATIN['}'] = T('##.', '.#.', '.#.', '.##', '.#.', '.#.', '##.');
LATIN['«'] = T('.#.#', '#.#.', '.#.#', '....', '....');
LATIN['»'] = T('#.#.', '.#.#', '#.#.', '....', '....');
// Angle brackets and the single guillemets ‹ › (French and Swiss quotes), also
// mirrored in Arabic text: <عمر> and ‹عمر› enclose the word as typed.
LATIN['<'] = T('..#', '.#.', '#..', '.#.', '..#', '...');
LATIN['>'] = T('#..', '.#.', '..#', '.#.', '#..', '...');
LATIN['‹'] = T('.#', '#.', '.#', '..', '..');
LATIN['›'] = T('#.', '.#', '#.', '..', '..');

// Signs that brand names, handles and slogans use: AT&T, @vallomar, #كوفي,
// 100%, 1+1=2, 24/7. The percent sign ٪ of Arabic text is drawn as %.
LATIN['&'] = T('.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#');
LATIN['@'] = T('#####', '#...#', '#.###', '#.#.#', '#.###', '#....', '#####');
LATIN['#'] = T('.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.....');
LATIN['%'] = T('##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##');
LATIN['٪'] = LATIN['%'];
// The per mille sign ‰ (a rate such as 5‰) is % with a second small square at
// the bottom; the Arabic per mille ؉ is the same sign.
LATIN['‰'] = T('##..#...', '##..#...', '...#....', '..#.....', '.#......', '#..##.##', '#..##.##');
LATIN['؉'] = LATIN['‰'];
LATIN['+'] = T('.#.', '###', '.#.', '...', '...');
LATIN['='] = T('###', '...', '###', '...', '...');
LATIN['/'] = T('..#', '..#', '.#.', '.#.', '.#.', '#..', '#..');
// The fraction slash ⁄, which ½ ¼ ¾ become under NFKC, and the division slash ∕.
LATIN['⁄'] = LATIN['/'];
LATIN['∕'] = LATIN['/'];
// The multiplication and division signs sit on the same middle line as + and =,
// as in 3×3 or 10÷2; × is a small cross and ÷ a bar with a dot above and below.
LATIN['×'] = T('#.#', '.#.', '#.#', '...', '...');
LATIN['÷'] = T('.#.', '...', '###', '...', '.#.', '...');
LATIN['*'] = T('#.#', '.#.', '#.#', '...', '...', '...', '...');
// The Arabic five-pointed star ٭, which marks a footnote or separates verses
// and headings in Arabic text, is drawn as the asterisk.
LATIN['٭'] = LATIN['*'];
// The last printable ASCII marks, so any text typed on a keyboard is drawn whole:
// the underscore of handles and file names (@omar_dev) is a four-cell bar on the
// baseline, a cell longer than the hyphen; the backslash is / turned round; the
// vertical bar is a full-height stroke; ^ hangs from the top and ~ is a small
// wave on the middle line.
LATIN['_'] = T('####');
LATIN['\\'] = LATIN['/'].map((row) => [...row].reverse().join(''));
LATIN['|'] = T('#', '#', '#', '#', '#', '#', '#');
LATIN['^'] = T('.#.', '#.#', '...', '...', '...', '...', '...');
LATIN['~'] = T('##.#', '#.##', '....', '....');
// Currency signs, for prices and names such as $5, 10€, £20 or ¥100: each is
// its letter (S, C, L, Y) crossed by one or two bars, a cell apart.
LATIN['$'] = T('..#..', '#####', '#.#..', '#####', '..#.#', '#####', '..#..');
LATIN['€'] = T('.####', '#....', '####.', '#....', '####.', '#....', '.####');
LATIN['£'] = T('..###', '.#...', '.#...', '####.', '.#...', '.#...', '#####');
LATIN['¥'] = T('#...#', '.#.#.', '..#..', '#####', '..#..', '#####', '..#..');
// The marks a brand puts after its name (Kufi©, Murabba®, Logo™): © and ® are
// a C and an R inside a square, full band height; ™ is a small TM at the top.
LATIN['©'] = T('#######', '#.....#', '#.###.#', '#.#...#', '#.###.#', '#.....#', '#######');
LATIN['®'] = T('#######', '#.....#', '#.##..#', '#.#.#.#', '#.##..#', '#.#.#.#', '#######');
LATIN['™'] = T('###.#...#', '.#..##.##', '.#..#.#.#', '.........', '.........', '.........', '.........');
// The degree sign hangs from the top of the band, as in 35° or 45°N.
LATIN['°'] = T('###', '#.#', '###', '...', '...', '...', '...');

// Eastern Arabic digits (٠–٩) and the Persian/Urdu ones (۰–۹, U+06F0) reuse the
// Latin digit shapes, so a year written either way comes out the same.
for (const set of ['٠١٢٣٤٥٦٧٨٩', '۰۱۲۳۴۵۶۷۸۹']) [...set].forEach((d, i) => { LATIN[d] = LATIN[i]; });

/** Convert a glyph (array of row strings) into a full-height boolean matrix [row][col]. */
export function toMatrix(rows) {
  const w = Math.max(...rows.map((r) => r.length));
  const pad = HEIGHT - rows.length;
  const m = [];
  for (let y = 0; y < HEIGHT; y++) {
    const src = y >= pad ? rows[y - pad] : '';
    const row = [];
    for (let x = 0; x < w; x++) row.push(src[x] === '#');
    m.push(row);
  }
  return m;
}
