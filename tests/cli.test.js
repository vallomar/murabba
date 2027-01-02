import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = fileURLToPath(new URL('../cli.js', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

test('cli writes an SVG to stdout', () => {
  const r = run('عمر', '--theme', 'zellige', '--style', 'tile', '--depth', '2');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.startsWith('<svg') && r.stdout.trimEnd().endsWith('</svg>'));
  assert.match(r.stdout, /<title>عمر<\/title>/);
});

test('cli honours --px and --animate', () => {
  const r = run('KUFI', '--px', '512', '--animate');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /width="512"/);
  assert.match(r.stdout, /@keyframes/);
});

test('cli rejects unknown options with a helpful message', () => {
  for (const [args, hint] of [
    [['عمر', '--theme', 'purple'], /unknown --theme "purple".*lapis/],
    [['عمر', '--style', 'blob'], /unknown --style/],
    [['عمر', '--layout', 'circle'], /unknown --layout/],
    [['عمر', '--depth', '9'], /--depth must be/],
    [['عمر', '--px', 'big'], /--px must be/],
  ]) {
    const r = run(...args);
    assert.equal(r.status, 1, args.join(' '));
    assert.match(r.stderr, hint);
    assert.equal(r.stdout, '');
  }
});

test('cli fails cleanly without supported letters or a word', () => {
  assert.equal(run('☃').status, 1);
  assert.equal(run().status, 1);
});

test('cli finds the word before or after switches', () => {
  for (const args of [['--animate', 'عمر'], ['--no-frame', 'KUFI', '--theme', 'ink'], ['--theme', 'ink', '--animate', 'KUFI']]) {
    const r = run(...args);
    assert.equal(r.status, 0, `${args.join(' ')}: ${r.stderr}`);
    assert.ok(r.stdout.startsWith('<svg'), args.join(' '));
  }
});

test('cli joins words typed without quotes into one text', () => {
  const quoted = run('Hello World', '--theme', 'ink');
  const split = run('Hello', '--theme', 'ink', 'World');
  assert.equal(split.status, 0, split.stderr);
  assert.equal(split.stdout, quoted.stdout);
  assert.match(split.stdout, /<title>Hello World<\/title>/);
  assert.equal(run('عمر', 'علي').stdout, run('عمر علي').stdout);
  // "-" reads the word from stdin, so another word next to it is a mistake.
  const both = spawnSync(process.execPath, [cli, '-', 'KUFI'], { encoding: 'utf8', input: 'عمر' });
  assert.equal(both.status, 1);
  assert.match(both.stderr, /give no other word/);
});

test('cli exits quietly when the reader closes the pipe early', () => {
  // `true` exits without reading, so the CLI writes into a closed pipe.
  const r = spawnSync('sh', ['-c', `"${process.execPath}" "${cli}" "Hello World" --depth 5 | true`], { encoding: 'utf8' });
  assert.ok(!/EPIPE|Unhandled/.test(r.stderr), r.stderr);
});

test('cli --transparent leaves out the background', () => {
  const solid = run('KUFI', '--theme', 'ink');
  const clear = run('KUFI', '--theme', 'ink', '--transparent');
  assert.equal(clear.status, 0, clear.stderr);
  assert.match(solid.stdout, /fill="#f3ead7"/);
  assert.ok(!clear.stdout.includes('fill="#f3ead7"'), 'background rect still there');
  assert.match(clear.stdout, /fill="#1c1917"/, 'letters still drawn');
});

test('cli --out writes the SVG to a file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'murabba-'));
  try {
    const file = join(dir, 'omar.svg');
    const r = run('عمر', '--out', file);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, '');
    assert.match(r.stderr, /wrote/);
    assert.match(readFileSync(file, 'utf8'), /^<svg[\s\S]*<\/svg>\n$/);
    const short = join(dir, 'short.svg');
    assert.equal(run('عمر', '-o', short).status, 0);
    assert.equal(readFileSync(short, 'utf8'), readFileSync(file, 'utf8'));
    assert.equal(run('عمر', '--out').status, 1);
    assert.match(run('عمر', '-o').stderr, /--out needs a value/);
    assert.equal(run('عمر', '--out', join(dir, 'missing', 'x.svg')).status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('cli --help prints usage and succeeds, with or without a word', () => {
  for (const args of [['--help'], ['-h'], ['عمر', '--help']]) {
    const r = run(...args);
    assert.equal(r.status, 0, args.join(' '));
    assert.match(r.stdout, /^usage: murabba/);
  }
  const missing = run('--animate');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /^usage: murabba/);
});

test('cli rejects a misspelt or unknown switch', () => {
  for (const args of [['KUFI', '--animte'], ['--no-fame', 'KUFI'], ['KUFI', '--colour', 'red']]) {
    const r = run(...args);
    assert.equal(r.status, 1, args.join(' '));
    assert.match(r.stderr, /unknown option --/);
    assert.equal(r.stdout, '');
  }
});

test('cli says which option is missing its value', () => {
  for (const args of [
    ['عمر', '--theme'],
    ['عمر', '--depth', '--animate'],
    ['--layout', '--no-frame', 'عمر'],
    ['عمر', '--out'],
  ]) {
    const r = run(...args);
    const name = args.find((a) => ['--theme', '--depth', '--layout', '--out'].includes(a));
    assert.equal(r.status, 1, args.join(' '));
    assert.match(r.stderr, new RegExp(`${name} needs a value`));
    assert.doesNotMatch(r.stderr, /undefined/);
    assert.equal(r.stdout, '');
  }
});

test('cli treats an empty option value as missing', () => {
  for (const args of [['عمر', '--out', ''], ['عمر', '--theme='], ['عمر', '-o', ' '], ['عمر', '--bg', '']]) {
    const r = run(...args);
    const name = args[1] === '-o' ? '--out' : args[1].replace('=', '');
    assert.equal(r.status, 1, args.join(' '));
    assert.match(r.stderr, new RegExp(`${name} needs a value`));
    assert.doesNotMatch(r.stderr, /ENOENT|cannot write/);
    assert.equal(r.stdout, '');
  }
});

test('cli checks --kashida', () => {
  for (const bad of ['wide', '-3', '2.5', '5000']) {
    const r = run('KUFI', '--layout', 'band', '--kashida', bad);
    assert.equal(r.status, 1, bad);
    assert.match(r.stderr, /--kashida must be/);
  }
  const plain = run('عمر', '--layout', 'band', '--no-frame');
  const long = run('عمر', '--layout', 'band', '--no-frame', '--kashida', '40');
  assert.equal(long.status, 0, long.stderr);
  const width = (svg) => Number(svg.match(/viewBox="\S+ \S+ (\S+)/)[1]);
  assert.ok(width(long.stdout) > width(plain.stdout), 'kashida should widen the band');
});

test('cli --list-themes prints every theme', async () => {
  const { THEMES } = await import('../src/core/render.js');
  const r = run('--list-themes');
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trim().split('\n');
  assert.equal(lines.length, Object.keys(THEMES).length);
  for (const [key, theme] of Object.entries(THEMES)) {
    assert.ok(lines.some((l) => l.startsWith(key + ' ') && l.includes(theme.name)), key);
  }
});

test('cli --version prints the package version', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const flag of ['--version', '-v']) {
    const r = run(flag);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), version);
  }
});

test('cli accepts --name=value as well as --name value', () => {
  const a = run('عمر', '--theme=neon', '--px=256', '--style=dot');
  const b = run('عمر', '--theme', 'neon', '--px', '256', '--style', 'dot');
  assert.equal(a.status, 0, a.stderr);
  assert.equal(a.stdout, b.stdout);
  const bad = run('عمر', '--theme=purple');
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /unknown --theme "purple"/);
  const empty = run('عمر', '--theme=');
  assert.notEqual(empty.status, 0);
  assert.match(empty.stderr, /--theme needs a value/);
});

test('cli reads the word from stdin when given -', () => {
  const piped = spawnSync(process.execPath, [cli, '-', '--theme', 'ink'], { input: 'عمر\n', encoding: 'utf8' });
  const direct = run('عمر', '--theme', 'ink');
  assert.equal(piped.status, 0, piped.stderr);
  assert.equal(piped.stdout, direct.stdout);
  const nothing = spawnSync(process.execPath, [cli, '-'], { input: '', encoding: 'utf8' });
  assert.equal(nothing.status, 1);
  assert.match(nothing.stderr, /usage/);
});

test('cli rejects a value on a switch and unknown short options', () => {
  const r = run('عمر', '--animate=yes');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--animate takes no value/);
  assert.equal(r.stdout, '');
  for (const opt of ['-t', '-x', '-animate']) {
    const s = run('عمر', opt);
    assert.equal(s.status, 1, opt);
    assert.match(s.stderr, new RegExp(`unknown option ${opt}`));
  }
  assert.equal(run('-h').status, 0);
});

test('cli warns about characters it leaves out', () => {
  const r = run('KUFI♥', '--theme', 'ink');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.startsWith('<svg'));
  assert.match(r.stderr, /left out "♥"/);
  assert.equal(run('KUFI').stderr, '');
});

test('cli --list-styles and --list-layouts print every choice', async () => {
  const { STYLES } = await import('../src/core/render.js');
  const styles = run('--list-styles');
  assert.equal(styles.status, 0, styles.stderr);
  assert.deepEqual(styles.stdout.trim().split('\n').map((l) => l.split(' ')[0]), STYLES);
  const layouts = run('--list-layouts');
  assert.equal(layouts.status, 0, layouts.stderr);
  assert.deepEqual(layouts.stdout.trim().split('\n').map((l) => l.split(' ')[0]), ['square', 'band', 'mirror', 'tile']);
  for (const layout of ['square', 'band', 'mirror', 'tile']) assert.equal(run('KUFI', '--layout', layout).status, 0, layout);
});

test('cli --margin sets the empty space around the design', () => {
  const vb = (r) => r.stdout.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const tight = run('KUFI', '--layout', 'band', '--no-frame', '--margin', '0');
  const roomy = run('KUFI', '--layout', 'band', '--no-frame', '--margin=4');
  assert.equal(tight.status, 0, tight.stderr);
  assert.equal(roomy.status, 0, roomy.stderr);
  assert.deepEqual(vb(tight).slice(0, 2), [0, 0]);
  assert.deepEqual(vb(roomy).slice(0, 2), [-4, -4]);
  assert.equal(vb(roomy)[2], vb(tight)[2] + 8);
  for (const bad of ['-1', '1.5', 'wide', '101']) {
    const r = run('KUFI', '--margin', bad);
    assert.equal(r.status, 1, bad);
    assert.match(r.stderr, /--margin must be/);
  }
});

test('cli --bg and --color replace the theme colours', () => {
  const r = run('KUFI', '--theme', 'ink', '--bg', '#102030', '--color=#FC0');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /fill="#102030"/);
  assert.match(r.stdout, /fill="#FC0"/);
  assert.ok(!r.stdout.includes('#1c1917'), 'theme ink still used');
  // --bg alone keeps the theme's ink
  const only = run('KUFI', '--theme', 'ink', '--bg', '#fff');
  assert.match(only.stdout, /fill="#fff"/);
  assert.match(only.stdout, /fill="#1c1917"/);
  // the # may be left out, since an unquoted # starts a shell comment
  const bare = run('KUFI', '--theme', 'ink', '--bg', '102030', '--color=FC0');
  assert.equal(bare.status, 0, bare.stderr);
  assert.match(bare.stdout, /fill="#102030"/);
  assert.match(bare.stdout, /fill="#FC0"/);
  // what the shell leaves of `--bg #fff`: a hint, not only "needs a value"
  const lost = run('KUFI', '--bg');
  assert.equal(lost.status, 1);
  assert.match(lost.stderr, /--bg needs a value \(an unquoted # starts a shell comment/);
  for (const bad of ['red', '#12345', 'url(x)', '#ggg', '##fff', 'fffff']) {
    const e = run('KUFI', '--color', bad);
    assert.equal(e.status, 1, bad);
    assert.match(e.stderr, /--color must be a hex colour/);
  }
});

test('cli suggests the closest choice for a typo', () => {
  for (const [args, hint] of [
    [['عمر', '--theme', 'lapiz'], /did you mean lapis\?/],
    [['عمر', '--style', 'sold'], /did you mean solid\?/],
    [['عمر', '--animte'], /did you mean --animate\?/],
    [['عمر', '--colour', '#fff'], /did you mean --color\?/],
  ]) {
    const r = run(...args);
    assert.equal(r.status, 1);
    assert.match(r.stderr, hint);
  }
  // Nothing close: no guess, just the list.
  const r = run('عمر', '--layout', 'circle');
  assert.doesNotMatch(r.stderr, /did you mean/);
});

test('cli refuses an --out name that is not .svg instead of writing SVG into it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'murabba-'));
  try {
    const r = run('عمر', '-o', join(dir, 'logo.png'));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /writes SVG only.*\.svg/);
    const ok = run('عمر', '-o', join(dir, 'logo.SVG'));
    assert.equal(ok.status, 0, ok.stderr);
    assert.ok(readFileSync(join(dir, 'logo.SVG'), 'utf8').startsWith('<svg'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('cli --out says in words why it cannot write', () => {
  const dir = mkdtempSync(join(tmpdir(), 'murabba-'));
  try {
    const missing = run('KUFI', '--out', join(dir, 'nope', 'logo.svg'));
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /the folder ".*nope" does not exist/);
    const folder = run('KUFI', '--out', dir);
    assert.equal(folder.status, 1);
    assert.match(folder.stderr, /it is a folder; give a file name such as .*logo\.svg/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('cli --title names the SVG and --no-title leaves the name out', () => {
  const named = run('عمر', '--title', 'Omar & Co <logo>');
  assert.equal(named.status, 0, named.stderr);
  assert.match(named.stdout, /<title>Omar &amp; Co &lt;logo&gt;<\/title>/);
  assert.match(named.stdout, /role="img"/);
  const none = run('عمر', '--no-title');
  assert.equal(none.status, 0, none.stderr);
  assert.ok(!none.stdout.includes('<title>'));
  assert.ok(!none.stdout.includes('role="img"'));
  assert.match(run('KUFI', '--title=Kufi Studio').stdout, /<title>Kufi Studio<\/title>/);
  const both = run('عمر', '--title', 'x', '--no-title');
  assert.equal(both.status, 1);
  assert.match(both.stderr, /not both/);
  assert.match(run('عمر', '--title').stderr, /--title needs a value/);
});

test('an option given twice takes its last value', () => {
  const r = run('عمر', '--theme', 'neon', '--theme', 'mono', '--px', '256', '--px=512');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /width="512"/);
  assert.match(r.stdout, /#000000/);
  assert.doesNotMatch(r.stdout, /#ff3cac/i, 'the first --theme (neon) is not used');
});
