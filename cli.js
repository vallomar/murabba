#!/usr/bin/env node
// murabba CLI — render square Kufic SVGs from the terminal.
//   node cli.js "عمر" --layout square --theme lapis --style solid --depth 3 > omar.svg
import { compose } from './src/core/compose.js';
import { renderSVG, THEMES, STYLES } from './src/core/render.js';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const text = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));

if (!text || args.includes('--help')) {
  console.error(`usage: murabba "<word>" [--layout square|band|mirror|tile] [--theme ${Object.keys(THEMES).join('|')}]
                [--style ${STYLES.join('|')}] [--depth 1-5] [--kashida N] [--no-frame] [--animate] [--px 1024]`);
  process.exit(text ? 0 : 1);
}
const comp = compose(text, {
  layout: opt('layout', 'square'), depth: +opt('depth', 3),
  kashida: opt('kashida', 'auto'), frame: !args.includes('--no-frame'),
});
if (comp.empty) { console.error('murabba: no supported letters in', JSON.stringify(text)); process.exit(1); }
process.stdout.write(renderSVG(comp, {
  theme: opt('theme', 'lapis'), style: opt('style', 'solid'), animate: args.includes('--animate'), px: +opt('px', 1024),
}) + '\n');
