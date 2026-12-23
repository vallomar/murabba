// Layouts: arrange a band of Kufic cells into a composition.
// Output: { size: [W, H], cells: [{ x, y, s, g }] } in abstract units,
// where s is the cell size and g is a group index (used for multi-colour themes).

import { band, pad } from './shape.js';

/** Rotate a boolean matrix 90° clockwise `k` times. */
export function rotate(cells, k) {
  let m = cells;
  for (let i = 0; i < ((k % 4) + 4) % 4; i++) {
    const h = m.length, w = m[0].length;
    m = Array.from({ length: w }, (_, y) => Array.from({ length: h }, (_, x) => m[h - 1 - x][y]));
  }
  return m;
}

function emit(out, m, x0, y0, s, g) {
  for (let y = 0; y < m.length; y++)
    for (let x = 0; x < m[0].length; x++)
      if (m[y][x]) out.push({ x: x0 + x * s, y: y0 + y * s, s, g });
}

/** Concentric squares filling an n×n cell area: the classic Kufic centre motif. */
function motif(out, x0, y0, size, g) {
  let n = Math.floor(size);
  if (n < 1) return;
  if (n % 2 === 0) n -= 1;
  const s = size / n;
  const m = Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => {
    const ring = Math.min(x, y, n - 1 - x, n - 1 - y);
    return ring % 2 === 0;
  }));
  emit(out, m, x0, y0, s, g);
}

/** Pinwheel: the band written four times around a square, rotating 90° each side. */
function pinwheel(out, b, x0, y0, s, depth, maxDepth, gBase) {
  const L = b.w, h = b.h;
  const sides = [
    [rotate(b.cells, 0), x0, y0],
    [rotate(b.cells, 1), x0 + L * s, y0],
    [rotate(b.cells, 2), x0 + h * s, y0 + L * s],
    [rotate(b.cells, 3), x0, y0 + h * s],
  ];
  sides.forEach(([m, x, y], i) => emit(out, m, x, y, s, gBase + i));
  const hole = L - h; // centre square, in cells
  if (hole <= 0) return;
  const cx = x0 + h * s, cy = y0 + h * s, hs = hole * s;
  if (depth < maxDepth && hole >= 5) {
    const inner = hs / (L + h);
    pinwheel(out, b, cx, cy, inner, depth + 1, maxDepth, gBase + 4);
  } else {
    // motif works in unit cells relative to the hole; rescale into place
    const start = out.length;
    motif(out, 0, 0, hole, gBase + 4);
    for (let i = start; i < out.length; i++) {
      const c = out[i];
      out[i] = { x: cx + c.x * s, y: cy + c.y * s, s: c.s * s, g: c.g };
    }
  }
}

function frame(out, W, H, gap, g) {
  // a 1-cell ring around everything, `gap` cells away
  const x0 = -gap - 1, y0 = -gap - 1, w = W + 2 * gap + 2, h = H + 2 * gap + 2;
  for (let x = 0; x < w; x++) { out.push({ x: x0 + x, y: y0, s: 1, g }); out.push({ x: x0 + x, y: y0 + h - 1, s: 1, g }); }
  for (let y = 1; y < h - 1; y++) { out.push({ x: x0, y: y0 + y, s: 1, g }); out.push({ x: x0 + w - 1, y: y0 + y, s: 1, g }); }
  return { x0, y0, w, h };
}

function finish(cells, W, H, withFrame) {
  if (!withFrame) return { size: [W, H], cells, origin: [0, 0] };
  const f = frame(cells, W, H, 1, 99);
  return { size: [f.w, f.h], cells, origin: [f.x0, f.y0] };
}

/**
 * @param {string} text
 * @param {{layout?: 'square'|'band'|'mirror'|'tile', depth?: number, frame?: boolean}} opts
 */
export function compose(text, opts = {}) {
  // A number (compose(2026)) or a missing word (null, undefined) used to throw
  // "text.trim is not a function"; a number is drawn as its digits and a missing
  // word gives the same empty result as "".
  const t = text == null ? '' : String(text);
  return { ...build(t, opts || {}), text: t.trim() };
}

function build(text, opts) {
  const { layout = 'square', depth = 2, frame: withFrame = true, kashida = 'auto' } = opts;
  const square = layout === 'square' || layout === 'tile';
  const minWidth = kashida === 'auto' ? (square ? 24 : 0) : Number(kashida) || 0;
  const raw = band(text, { minWidth });
  if (raw.w === 0) return { size: [1, 1], cells: [], origin: [0, 0], empty: true };
  const b = pad(raw, 1);
  const cells = [];

  if (layout === 'band') {
    emit(cells, b.cells, 0, 0, 1, 0);
    return finish(cells, b.w, b.h, withFrame);
  }
  if (layout === 'mirror') {
    emit(cells, b.cells, 0, 0, 1, 0);
    emit(cells, rotate(b.cells, 2), 0, b.h, 1, 2);
    return finish(cells, b.w, b.h * 2, withFrame);
  }
  // square & tile
  const sq = [];
  if (b.w <= b.h) { // too short for a pinwheel: just centre the band
    emit(sq, b.cells, 0, 0, 1, 0);
  } else {
    pinwheel(sq, b, 0, 0, 1, 1, Math.max(1, depth), 0);
  }
  const side = Math.max(b.w + b.h, b.w);
  if (layout === 'tile') {
    const n = 3;
    // A short band is not a pinwheel: repeat it at its own size, or the
    // pattern would have wide empty gaps between the copies.
    const [sx, sy] = b.w <= b.h ? [b.w, b.h] : [side, side];
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++)
      for (const c of sq) cells.push({ ...c, x: c.x + tx * sx, y: c.y + ty * sy });
    return finish(cells, sx * n, sy * n, false);
  }
  cells.push(...sq);
  if (b.w <= b.h) return finish(cells, b.w, b.h, withFrame); // short band: canvas hugs it
  return finish(cells, side, side, withFrame);
}
