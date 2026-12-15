// Regenerates the images in docs/ (README gallery, favicon, social card).
// Usage: node scripts/gallery.mjs   (then rsvg-convert to make PNGs, see README)
import { writeFileSync, mkdirSync } from 'node:fs';
import { compose } from '../src/core/compose.js';
import { renderSVG } from '../src/core/render.js';

mkdirSync('docs/gallery', { recursive: true });
const items = [
  ['omar', 'عمر', { layout: 'square', depth: 3 }, { theme: 'lapis', style: 'solid' }],
  ['salam', 'سلام', { layout: 'square', depth: 3 }, { theme: 'terra', style: 'tile' }],
  ['mauritania', 'موريتانيا', { layout: 'square', depth: 2 }, { theme: 'desert', style: 'tile' }],
  ['kufi', 'KUFI', { layout: 'square', depth: 3 }, { theme: 'neon', style: 'dot' }],
  ['muhammad', 'محمد', { layout: 'square', depth: 3 }, { theme: 'ink', style: 'solid' }],
  ['hubb', 'حب', { layout: 'square', depth: 4 }, { theme: 'emerald', style: 'outline' }],
  ['nouakchott', 'نواكشوط', { layout: 'band' }, { theme: 'zellige', style: 'tile' }],
  ['pattern', 'سلام', { layout: 'tile', depth: 2 }, { theme: 'zellige', style: 'solid' }],
];
for (const [name, text, c, r] of items) {
  writeFileSync(`docs/gallery/${name}.svg`, renderSVG(compose(text, c), { ...r, px: 600 }));
}
writeFileSync('docs/hero-animated.svg', renderSVG(compose('مربع', { layout: 'square', depth: 3 }), { theme: 'lapis', style: 'tile', animate: true, px: 520 }));
writeFileSync('docs/favicon.svg', renderSVG(compose('مربع', { layout: 'square', depth: 1, frame: false }), { theme: 'lapis', style: 'solid', margin: 1, px: 64 }));
console.log('ok');
