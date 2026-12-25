// SVG renderer: themes, cell styles and an optional build-up animation.

export const THEMES = {
  lapis:   { name: 'Lapis & Gold', bg: '#0d2252', palette: ['#e9c46a'], frame: '#e9c46a' },
  zellige: { name: 'Zellige', bg: '#f5f0e6', palette: ['#0f5c78', '#1b8a6b', '#c8553d', '#1d3557', '#d4a017'], frame: '#1d3557' },
  ink:     { name: 'Ink & Paper', bg: '#f3ead7', palette: ['#1c1917'], frame: '#1c1917' },
  desert:  { name: 'Sahara Night', bg: '#170f22', palette: ['#f4a261', '#e76f51', '#f4a261', '#e76f51', '#ffd29d'], frame: '#ffd29d' },
  emerald: { name: 'Emerald', bg: '#062a22', palette: ['#7ee0b5', '#c9f2df'], frame: '#c9f2df' },
  neon:    { name: 'Neon', bg: '#07060f', palette: ['#ff3cac', '#9d6bff', '#2bb3ff', '#00f5d4', '#ffe66d'], frame: '#9d6bff', glow: true },
  terra:   { name: 'Terracotta', bg: '#e8d5b7', palette: ['#8a3b12', '#b5541c'], frame: '#5c2a0e' },
  mono:    { name: 'Mono', bg: '#ffffff', palette: ['#000000'], frame: '#000000' },
  // the old manuscript libraries of Chinguetti, Mauritania: iron-gall ink and red ochre on aged paper
  chinguetti: { name: 'Chinguetti', bg: '#ead9b5', palette: ['#3b2412', '#9c3d1f', '#3b2412', '#9c3d1f', '#6b4a1f'], frame: '#3b2412' },
};

export const STYLES = ['solid', 'tile', 'dot', 'outline'];

const f = (n) => +n.toFixed(3);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function shape(c, style) {
  const { x, y, s } = c;
  switch (style) {
    case 'tile': {
      const g = s * 0.1;
      return `<rect x="${f(x + g)}" y="${f(y + g)}" width="${f(s - 2 * g)}" height="${f(s - 2 * g)}" rx="${f(s * 0.14)}"/>`;
    }
    case 'dot':
      return `<circle cx="${f(x + s / 2)}" cy="${f(y + s / 2)}" r="${f(s * 0.42)}"/>`;
    case 'outline': {
      const g = s * 0.16;
      return `<rect x="${f(x + g)}" y="${f(y + g)}" width="${f(s - 2 * g)}" height="${f(s - 2 * g)}" fill="none" stroke-width="${f(s * 0.12)}"/>`;
    }
    default: { // solid — a little overlap hides anti-aliasing seams between cells
      const o = s * 0.04;
      return `<rect x="${f(x - o)}" y="${f(y - o)}" width="${f(s + 2 * o)}" height="${f(s + 2 * o)}"/>`;
    }
  }
}

/**
 * @param comp   output of compose()
 * @param opts   { theme, style, animate, margin, background, px, title }
 *               title: accessible name for screen readers; defaults to the
 *               composed text, pass false to leave it out.
 */
export function renderSVG(comp, opts = {}) {
  // A theme object comes from the caller, so its colours are escaped before they
  // go into attributes, and a missing palette or frame falls back to Lapis.
  const given = opts.theme && typeof opts.theme === 'object' ? opts.theme : (Object.hasOwn(THEMES, opts.theme ?? '') ? THEMES[opts.theme] : THEMES.lapis);
  const palette = Array.isArray(given.palette) && given.palette.length ? given.palette : THEMES.lapis.palette;
  const theme = {
    ...given,
    bg: esc(given.bg || THEMES.lapis.bg),
    palette: palette.map(esc),
    frame: esc(given.frame || palette[0]),
  };
  const style = STYLES.includes(opts.style) ? opts.style : 'solid';
  const animate = !!opts.animate;
  const background = opts.background !== false;
  const [W, H] = comp.size;
  const [ox, oy] = comp.origin || [0, 0];
  // A negative or non-numeric margin used to give a viewBox such as "NaN NaN NaN NaN"
  // or a negative size, which draws nothing; fall back to the default instead.
  const autoMargin = Math.max(2, Math.round(Math.max(W, H) * 0.06));
  const m = Number.isFinite(Number(opts.margin)) && Number(opts.margin) >= 0 && opts.margin !== null && opts.margin !== ''
    ? Number(opts.margin) : autoMargin;
  const vb = [ox - m, oy - m, W + 2 * m, H + 2 * m];
  // A bad width (negative, text, Infinity) used to land in the SVG as width="-5" or "NaN".
  const px = Number.isFinite(Number(opts.px)) && Number(opts.px) > 0 ? Number(opts.px) : 1024;
  const width = px, height = Math.round(px * vb[3] / vb[2]);

  // group by colour
  const byColor = new Map();
  const cx = ox + W / 2, cy = oy + H / 2;
  const maxD = Math.hypot(W / 2, H / 2) || 1;
  for (const c of comp.cells) {
    const color = c.g === 99 ? theme.frame : theme.palette[c.g % theme.palette.length];
    if (!byColor.has(color)) byColor.set(color, []);
    byColor.get(color).push(c);
  }

  const parts = [];
  const title = opts.title === false ? '' : (opts.title ?? comp.text ?? '');
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(' ')}" width="${width}" height="${height}" shape-rendering="geometricPrecision"${title ? ' role="img"' : ''}>`);
  if (title) parts.push(`<title>${esc(title)}</title>`);
  const defs = [];
  // The blur grows with the design, and ids are shared by every SVG inlined in
  // one HTML page: with a plain id="glow", a second logo on the page used the
  // first one's blur. Naming the filter after its blur keeps each one right.
  const blur = f(Math.max(W, H) * 0.004 + 0.15);
  const glowId = `murabba-glow-${String(blur).replace('.', '_')}`;
  if (theme.glow) defs.push(`<filter id="${glowId}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  if (animate) {
    // People who turned on "reduce motion" see the finished logo at once
    // instead of every cell spinning in.
    defs.push(`<style>.k>*{opacity:0;transform-box:fill-box;transform-origin:center;animation:k .7s cubic-bezier(.2,.8,.2,1.2) forwards}@keyframes k{from{opacity:0;transform:scale(.2) rotate(45deg)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.k>*{animation:none;opacity:1}}</style>`);
  }
  if (defs.length) parts.push(`<defs>${defs.join('')}</defs>`);
  if (background) parts.push(`<rect x="${f(vb[0])}" y="${f(vb[1])}" width="${f(vb[2])}" height="${f(vb[3])}" fill="${theme.bg}"/>`);

  for (const [color, cells] of byColor) {
    if (style === 'solid' && !animate) {
      // one path per colour: adjacent squares are filled together, so no seams at all
      const d = cells.map((c) => `M${f(c.x)} ${f(c.y)}h${f(c.s)}v${f(c.s)}h${f(-c.s)}z`).join('');
      parts.push(`<path fill="${color}"${theme.glow ? ` filter="url(#${glowId})"` : ''} d="${d}"/>`);
      continue;
    }
    const paint = style === 'outline' ? `stroke="${color}"` : `fill="${color}"`;
    parts.push(`<g ${paint}${theme.glow ? ` filter="url(#${glowId})"` : ''}${animate ? ' class="k"' : ''}>`);
    for (const c of cells) {
      let el = shape(c, style);
      if (animate) {
        const d = Math.hypot(c.x + c.s / 2 - cx, c.y + c.s / 2 - cy) / maxD;
        el = el.replace('/>', ` style="animation-delay:${(d * 1.6).toFixed(2)}s"/>`);
      }
      parts.push(el);
    }
    parts.push('</g>');
  }
  parts.push('</svg>');
  return parts.join('');
}
