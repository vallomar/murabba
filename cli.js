#!/usr/bin/env node
// murabba CLI — render square Kufic SVGs from the terminal.
//   node cli.js "عمر" --layout square --theme lapis --style solid --depth 3 > omar.svg
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { compose } from './src/core/compose.js';
import { renderSVG, THEMES, STYLES } from './src/core/render.js';
import { unsupported } from './src/core/shape.js';

// `--theme=neon` is the same as `--theme neon`: split it before anything reads the options.
// A switch such as --animate takes no value, so `--animate=yes` is an error.
const SWITCHES = ['no-frame', 'no-title', 'transparent', 'animate', 'help', 'list-themes', 'list-styles', 'list-layouts', 'version'];
const switchValue = [];
// -o is short for --out (the usual name for an output file).
const args = process.argv.slice(2).map((a) => (a === '-o' ? '--out' : a)).flatMap((a) => {
  const m = /^--([a-z-]+)=(.*)$/s.exec(a);
  if (m && SWITCHES.includes(m[1])) { switchValue.push(m[1]); return ['--' + m[1]]; }
  return m ? ['--' + m[1], m[2]] : [a];
});
// Options that take a value; every other --flag is a plain switch, so the word
// may come before or after any of them (e.g. `murabba --animate "عمر"`).
const VALUE_OPTS = ['layout', 'theme', 'style', 'depth', 'kashida', 'px', 'margin', 'bg', 'color', 'title', 'out'];
// An option given twice (`--theme neon ... --theme lapis`, e.g. a shell alias
// plus a choice typed after it) takes its last value, as most commands do.
const opt = (name, def) => { const i = args.lastIndexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
// Words typed without quotes (`murabba Hello World`) arrive as separate
// arguments; they are joined with a space, as the shell split them, instead of
// drawing only the first one.
const positional = args.filter((a, i) => !a.startsWith('--') && !VALUE_OPTS.includes((args[i - 1] || '').slice(2)));
const word = positional.length ? positional.join(' ') : undefined;
// A lone "-" reads the word from stdin, e.g. `echo عمر | murabba - > omar.svg`.
// With nothing piped in, stdin is the terminal and reading it would wait
// forever without a word, so stop and say how to pipe the word in.
const readStdin = () => {
  if (process.stdin.isTTY) { console.error('murabba: "-" reads the word from a pipe, e.g. echo عمر | murabba -'); process.exit(1); }
  try { return readFileSync(0, 'utf8').trim(); } catch { return ''; }
};
const text = word === '-' ? readStdin() : word;

const USAGE = `usage: murabba "<word>"|- [--layout square|band|mirror|tile] [--theme ${Object.keys(THEMES).join('|')}]
                [--style ${STYLES.join('|')}] [--depth 1-5] [--kashida N] [--no-frame] [--transparent] [--animate] [--px 1024] [--margin N]
                [--bg #hex|hex] [--color #hex|hex] [--title "name"|--no-title] [--out|-o file.svg]
                (any value option also works as --name=value, e.g. --theme=neon)
       echo "<word>" | murabba - [options]   (read the word from stdin)
       murabba --list-themes | --list-styles | --list-layouts
       murabba --version`;
// Asked-for help goes to stdout and succeeds; a missing word is an error.
if (args.includes('--help') || args.includes('-h')) { console.log(USAGE); process.exit(0); }
if (args.includes('--version') || args.includes('-v')) {
  const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
  console.log(pkg.version);
  process.exit(0);
}
if (args.includes('--list-themes')) {
  for (const [key, t] of Object.entries(THEMES)) console.log(`${key.padEnd(11)} ${t.name.padEnd(13)} ${t.bg} on ${t.palette.filter((c, i, a) => a.indexOf(c) === i).join(' ')}`);
  process.exit(0);
}
const LAYOUTS = {
  square: 'the word four times around a square, turning 90° each side',
  band: 'one straight line',
  mirror: 'the line and its upside-down reflection',
  tile: 'the square repeated 3×3 as a seamless pattern',
};
const STYLE_NOTES = { solid: 'filled squares', tile: 'rounded zellige tiles with small gaps', dot: 'round dots', outline: 'hollow squares' };
if (args.includes('--list-styles')) {
  for (const s of STYLES) console.log(`${s.padEnd(8)} ${STYLE_NOTES[s] || ''}`.trimEnd());
  process.exit(0);
}
if (args.includes('--list-layouts')) {
  for (const [key, note] of Object.entries(LAYOUTS)) console.log(`${key.padEnd(7)} ${note}`);
  process.exit(0);
}
if (!text) { console.error(USAGE); process.exit(1); }
const fail = (msg) => { console.error('murabba: ' + msg); process.exit(1); };
// Edit distance, to suggest the choice a typo was meant to be (--theme lapiz -> lapis).
const distance = (a, b) => {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row.push(Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    prev = row;
  }
  return prev[b.length];
};
const closest = (value, allowed) => {
  const v = String(value).toLowerCase();
  const [best] = allowed.map((a) => [a, distance(v, a)]).sort((x, y) => x[1] - y[1]);
  return best && best[1] <= Math.max(1, Math.floor(best[0].length / 3)) ? best[0] : null;
};
if (positional.length > 1 && positional.includes('-')) fail('"-" reads the word from stdin, so give no other word with it');
if (switchValue.length) fail(`--${switchValue[0]} takes no value (see murabba --help)`);
// A short option other than -h, -v and the stdin "-" used to be taken as the word.
args.forEach((a, i) => {
  const isValue = VALUE_OPTS.includes((args[i - 1] || '').slice(2)); // e.g. --kashida -3, checked later
  if (!isValue && /^-[^-]/.test(a) && !['-h', '-v'].includes(a)) fail(`unknown option ${a} (see murabba --help)`);
});
// A misspelt switch such as --animte used to be ignored without a word.
for (const a of args) {
  if (!a.startsWith('--')) continue;
  const name = a.slice(2);
  if (!VALUE_OPTS.includes(name) && !SWITCHES.includes(name)) {
    const guess = closest(name, [...VALUE_OPTS, ...SWITCHES]);
    fail(`unknown option ${a}${guess ? ` (did you mean --${guess}?)` : ''} (see murabba --help)`);
  }
}
// A value option at the end, followed by another option, or given an empty
// value (`--out ""`, `--theme=`) has no value: say so instead of reporting
// "undefined" or "--animate" as a bad value, or failing to write a file named "".
args.forEach((a, i) => {
  const next = args[i + 1];
  if (a.startsWith('--') && VALUE_OPTS.includes(a.slice(2)) && (next === undefined || next.trim() === '' || next.startsWith('--'))) {
    // `--bg #fff` typed without quotes loses its value to the shell.
    const colour = ['--bg', '--color'].includes(a) ? ` (an unquoted # starts a shell comment: write ${a} '#fff' or ${a} fff)` : '';
    fail(`${a} needs a value${colour} (see murabba --help)`);
  }
});
const oneOf = (name, value, allowed) => {
  if (!allowed.includes(value)) {
    const guess = closest(value, allowed);
    fail(`unknown --${name} "${value}"${guess ? ` (did you mean ${guess}?)` : ''} (choose ${allowed.join(', ')})`);
  }
  return value;
};
const layout = oneOf('layout', opt('layout', 'square'), Object.keys(LAYOUTS));
const theme = oneOf('theme', opt('theme', 'lapis'), Object.keys(THEMES));
const style = oneOf('style', opt('style', 'solid'), STYLES);
const depth = Number(opt('depth', 3));
if (!Number.isInteger(depth) || depth < 1 || depth > 5) fail('--depth must be a whole number from 1 to 5');
const kashida = opt('kashida', 'auto');
if (kashida !== 'auto' && !(/^\d+$/.test(kashida) && Number(kashida) <= 200)) fail('--kashida must be "auto" or a whole number from 0 to 200');
const px = Number(opt('px', 1024));
if (!Number.isFinite(px) || px < 16 || px > 16384) fail('--px must be a number from 16 to 16384');
// Empty space around the design, in cells; left out, it is about 6% of the design.
const marginOpt = opt('margin');
if (marginOpt !== undefined && !(/^\d+$/.test(marginOpt) && Number(marginOpt) <= 100)) fail('--margin must be a whole number of cells from 0 to 100');
const margin = marginOpt === undefined ? undefined : Number(marginOpt);
// --bg and --color replace the theme's background and ink with your own colours.
// An unquoted # starts a shell comment (`--bg #fff` reaches murabba as `--bg`
// alone), so the # may be left out: `--bg fff` and `--bg 0d2252` work too.
const hex = (name) => {
  const v = opt(name);
  if (v === undefined) return v;
  if (!/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) fail(`--${name} must be a hex colour such as #0d2252 or #fff`);
  return v.startsWith('#') ? v : '#' + v;
};
const bg = hex('bg'), color = hex('color');
const base = THEMES[theme];
const palette = { ...base, bg: bg || base.bg, ...(color ? { palette: [color], frame: color } : {}) };

const comp = compose(text, {
  layout, depth,
  kashida, frame: !args.includes('--no-frame'),
});
if (comp.empty) { console.error('murabba: no supported letters in', JSON.stringify(text)); process.exit(1); }
// Characters without a glyph (punctuation, emoji...) used to vanish without a word.
const skipped = unsupported(text);
if (skipped.length) console.error(`murabba: left out ${skipped.map((c) => JSON.stringify(c)).join(' ')} (no glyph for ${skipped.length > 1 ? 'them' : 'it'})`);
// The SVG's <title> (what screen readers say, and what a browser tab shows) is the
// word itself unless --title names the logo, e.g. a brand written in Arabic
// letters; --no-title leaves it out.
if (args.includes('--no-title') && args.includes('--title')) fail('use --title or --no-title, not both');
const title = args.includes('--no-title') ? false : opt('title');
const svg = renderSVG(comp, {
  theme: palette, style, animate: args.includes('--animate'), px, margin,
  background: !args.includes('--transparent'), title,
}) + '\n';
const out = opt('out');
// The output is always SVG; a file named logo.png would hold SVG text that image
// viewers refuse to open, so stop before writing it.
const ext = (/\.([a-z0-9]+)$/i.exec(out || '') || [])[1];
if (ext && ext.toLowerCase() !== 'svg') {
  fail(`--out ${out}: murabba writes SVG only, so use a .svg name (open the SVG in a browser to save a ${ext.toUpperCase()})`);
}
// A reader that stops early (`murabba عمر | head -c 200`) closes the pipe; that
// is not an error, so exit quietly instead of printing an EPIPE stack trace.
process.stdout.on('error', (e) => { if (e.code === 'EPIPE') process.exit(0); throw e; });
if (!args.includes('--out')) process.stdout.write(svg);
else {
  // Say in words what the usual failures mean; a bare ENOENT or EISDIR tells
  // the reader little.
  const REASONS = {
    ENOENT: () => `the folder ${JSON.stringify(dirname(out))} does not exist`,
    EISDIR: () => `it is a folder; give a file name such as ${join(out, 'logo.svg')}`,
    EACCES: () => 'permission denied',
    EROFS: () => 'the disk is read-only',
  };
  try { writeFileSync(out, svg); } catch (e) { fail(`cannot write ${out}: ${REASONS[e.code] ? REASONS[e.code]() : e.code || e.message}`); }
  console.error(`murabba: wrote ${out}`);
}
