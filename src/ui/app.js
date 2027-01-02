import { compose } from '../core/compose.js';
import { renderSVG, THEMES } from '../core/render.js';
import { unsupported } from '../core/shape.js';
import { readState } from './hash.js';

const $ = (id) => document.getElementById(id);
const EXAMPLES = ['عمر', 'سلام', 'نواكشوط', 'موريتانيا', 'محمد', 'الله', 'حب', 'OMAR', 'KUFI', 'CODE'];

const I18N = {
  ar: {
    tagline: 'مولّد شعارات بالخط الكوفي المربع', star: 'نجمة على GitHub', text: 'كلمتك', layout: 'التكوين',
    square: 'مربع', band: 'سطر', mirror: 'مرآة', tile: 'زخرفة', depth: 'التكرار', kashida: 'الكشيدة',
    theme: 'الألوان', style: 'الخلايا', solid: 'مصمت', tiles: 'زليج', dots: 'نقاط', outline: 'إطار',
    frame: 'إطار خارجي', animate: 'حركة', surprise: 'فاجئني', animsvg: 'SVG متحرك', copy: 'نسخ SVG',
    share: 'مشاركة الرابط', foot: 'صُنع بحب في نواكشوط · مجاني ومفتوح المصدر',
    copied: 'تم النسخ ✓', linkCopied: 'تم نسخ الرابط ✓', empty: 'اكتب كلمة بالعربية أو الإنجليزية',
    cells: (n) => `${n} خلية`, leftOut: (cs) => `لم تُرسم: ${cs}`,
  },
  en: {
    copied: 'Copied ✓', linkCopied: 'Link copied ✓', empty: 'Type a word in Arabic or English',
    cells: (n) => `${n.toLocaleString()} cells`, leftOut: (cs) => `left out: ${cs}`,
  },
};

const state = {
  text: 'عمر', layout: 'square', depth: 3, kashida: 24, theme: 'lapis', style: 'solid',
  frame: true, animate: true, lang: 'en',
};

// ---------------------------------------------------------------- URL state
function readHash() {
  Object.assign(state, readState(location.hash, state));
}
function writeHash() {
  const p = new URLSearchParams({ t: state.text, l: state.layout, d: state.depth, k: state.kashida,
    th: state.theme, s: state.style, f: state.frame ? 1 : 0 });
  // The animation is on unless the link says a=0, so links made before it keep working.
  if (!state.animate) p.set('a', 0);
  if (state.lang !== 'en') p.set('lang', state.lang);
  history.replaceState(null, '', '#' + p.toString());
}

// ---------------------------------------------------------------- rendering
function currentSVG(extra = {}) {
  const comp = compose(state.text, { layout: state.layout, depth: state.depth, frame: state.frame, kashida: state.kashida });
  return { comp, svg: renderSVG(comp, { theme: state.theme, style: state.style, animate: state.animate, px: 1024, ...extra }) };
}

const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;

function render() {
  const { comp, svg } = currentSVG();
  $('canvas').innerHTML = comp.empty ? '' : svg;
  // Say which characters have no glyph (an emoji, ♥...), as the CLI does,
  // instead of letting them disappear from the logo without a word.
  const skipped = unsupported(state.text);
  const hint = comp.empty ? t('empty') : t('cells')(comp.cells.length);
  $('hint').textContent = skipped.length ? `${hint} · ${t('leftOut')(skipped.join(' '))}` : hint;
  $('depthField').style.opacity = state.layout === 'square' || state.layout === 'tile' ? 1 : .35;
  $('depthOut').textContent = state.depth;
  $('kashOut').textContent = state.kashida;
  document.querySelectorAll('#layout button').forEach((b) => b.classList.toggle('on', b.dataset.v === state.layout));
  document.querySelectorAll('#style button').forEach((b) => b.classList.toggle('on', b.dataset.v === state.style));
  document.querySelectorAll('.swatch').forEach((b) => b.classList.toggle('on', b.dataset.v === state.theme));
  writeHash();
}

let pending = 0;
const schedule = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(render); };

// ---------------------------------------------------------------- UI setup
function buildThemes() {
  const box = $('themes');
  for (const [key, th] of Object.entries(THEMES)) {
    const b = document.createElement('button');
    b.className = 'swatch'; b.dataset.v = key; b.title = th.name; b.style.background = th.bg;
    const cols = [...th.palette, th.frame].slice(0, 3);
    b.innerHTML = `<i>${Array.from({ length: 9 }, (_, i) => `<b style="background:${(i % 2 === 0) ? cols[i % cols.length] : 'transparent'}"></b>`).join('')}</i>`;
    b.onclick = () => { state.theme = key; schedule(); };
    box.appendChild(b);
  }
}

function buildExamples() {
  for (const w of EXAMPLES) {
    const b = document.createElement('button');
    b.textContent = w; b.type = 'button';
    b.onclick = () => { state.text = w; $('text').value = w; schedule(); };
    $('examples').appendChild(b);
  }
}

function applyLang() {
  const ar = state.lang === 'ar';
  document.documentElement.lang = ar ? 'ar' : 'en';
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  $('langBtn').textContent = ar ? 'English' : 'العربية';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!el.dataset.en) el.dataset.en = el.textContent;
    el.textContent = ar ? (I18N.ar[el.dataset.i18n] || el.dataset.en) : el.dataset.en;
  });
}

function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 1600);
}

function slug() {
  return 'murabba-' + (state.text.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'logo');
}

function download(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

async function toPNG(size = 2048) {
  const { svg } = currentSVG({ animate: false, px: size });
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  URL.revokeObjectURL(img.src);
  return new Promise((r) => c.toBlob(r, 'image/png'));
}

function surprise() {
  const keys = Object.keys(THEMES);
  state.theme = keys[Math.floor(Math.random() * keys.length)];
  state.style = ['solid', 'tile', 'dot', 'outline'][Math.floor(Math.random() * 4)];
  state.layout = ['square', 'square', 'square', 'mirror', 'band', 'tile'][Math.floor(Math.random() * 6)];
  state.depth = 1 + Math.floor(Math.random() * 4);
  state.kashida = [0, 16, 24, 32, 40][Math.floor(Math.random() * 5)];
  $('depth').value = state.depth; $('kashida').value = state.kashida;
  schedule();
}

function brandMark() {
  const svg = renderSVG(compose('مربع', { layout: 'square', depth: 2, frame: false, kashida: 24 }),
    { theme: 'lapis', style: 'solid', margin: 1, px: 88, title: false });
  $('brandMark').innerHTML = svg;
}

function init() {
  readHash();
  buildThemes();
  buildExamples();
  brandMark();
  $('text').value = state.text;
  $('depth').value = state.depth;
  $('kashida').value = state.kashida;
  $('frame').checked = state.frame;
  $('animate').checked = state.animate;

  $('text').addEventListener('input', (e) => { state.text = e.target.value; schedule(); });
  $('depth').addEventListener('input', (e) => { state.depth = +e.target.value; schedule(); });
  $('kashida').addEventListener('input', (e) => { state.kashida = +e.target.value; schedule(); });
  $('frame').addEventListener('change', (e) => { state.frame = e.target.checked; schedule(); });
  $('animate').addEventListener('change', (e) => { state.animate = e.target.checked; schedule(); });
  document.querySelectorAll('#layout button').forEach((b) => b.onclick = () => { state.layout = b.dataset.v; schedule(); });
  document.querySelectorAll('#style button').forEach((b) => b.onclick = () => { state.style = b.dataset.v; schedule(); });
  $('shuffle').onclick = surprise;
  $('langBtn').onclick = () => { state.lang = state.lang === 'ar' ? 'en' : 'ar'; applyLang(); render(); };

  $('dlSvg').onclick = () => download(slug() + '.svg', new Blob([currentSVG({ animate: false }).svg], { type: 'image/svg+xml' }));
  $('dlAnim').onclick = () => download(slug() + '-animated.svg', new Blob([currentSVG({ animate: true }).svg], { type: 'image/svg+xml' }));
  $('dlPng').onclick = async () => download(slug() + '.png', await toPNG());
  $('copySvg').onclick = async () => { await navigator.clipboard.writeText(currentSVG({ animate: false }).svg); toast(t('copied')); };
  $('share').onclick = async () => { writeHash(); await navigator.clipboard.writeText(location.href); toast(t('linkCopied')); };

  applyLang();
  render();
}

init();
