// Read the editor state from a shared link's #hash.
//
// The hash comes from whoever made the link, so every value is checked: a
// mistyped or hand-edited link (say k=100000) must not freeze the page or
// leave the controls showing a value they cannot hold. Anything invalid keeps
// the current value instead.
import { THEMES, STYLES } from '../core/render.js';

export const LAYOUTS = ['square', 'band', 'mirror', 'tile'];
export const LANGS = ['en', 'ar'];
// Same limits as the sliders in index.html.
export const DEPTH = [1, 5];
export const KASHIDA = [0, 60];

const intIn = (v, [lo, hi]) => {
  if (!/^\d+$/.test(v)) return null;
  const n = Number(v);
  return n >= lo && n <= hi ? n : null;
};

/** Return a copy of `state` updated from the hash (with or without the leading #). */
export function readState(hash, state) {
  const p = new URLSearchParams(String(hash).replace(/^#/, ''));
  const next = { ...state };
  // Cut by characters, not UTF-16 units, so a link never ends in half an emoji.
  if (p.has('t')) next.text = [...p.get('t')].slice(0, 60).join('');
  if (LAYOUTS.includes(p.get('l'))) next.layout = p.get('l');
  if (p.has('d')) next.depth = intIn(p.get('d'), DEPTH) ?? next.depth;
  if (p.has('k')) next.kashida = intIn(p.get('k'), KASHIDA) ?? next.kashida;
  if (Object.hasOwn(THEMES, p.get('th') ?? '')) next.theme = p.get('th');
  if (STYLES.includes(p.get('s'))) next.style = p.get('s');
  // f=0 or f=false turns the frame off, and a=0 the animation; anything else keeps it on.
  const on = (key) => !['0', 'false', 'off', 'no'].includes(p.get(key).toLowerCase());
  if (p.has('f')) next.frame = on('f');
  if (p.has('a')) next.animate = on('a');
  if (LANGS.includes(p.get('lang'))) next.lang = p.get('lang');
  return next;
}
