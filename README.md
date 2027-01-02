<div align="center">

<img src="docs/hero-animated.svg" width="260" alt="The word مربع (murabba) drawn in square Kufic, building itself up">

# Murabba · مربّع

**Type any word, Arabic or English, and watch it become square Kufic calligraphy.**

Recursive geometric compositions · 9 themes · SVG / PNG / animated SVG · 100% in your browser

[![CI](https://github.com/vallomar/murabba/actions/workflows/ci.yml/badge.svg)](https://github.com/vallomar/murabba/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-open-e9c46a)](https://vallomar.github.io/murabba/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

### [✦ Try it live → vallomar.github.io/murabba](https://vallomar.github.io/murabba/)

</div>

<table>
  <tr>
    <td><img src="docs/gallery/omar.png" alt="عمر in Lapis & Gold"></td>
    <td><img src="docs/gallery/mauritania.png" alt="موريتانيا in Sahara Night tiles"></td>
    <td><img src="docs/gallery/kufi.png" alt="KUFI in neon dots"></td>
    <td><img src="docs/gallery/salam.png" alt="سلام in terracotta tiles"></td>
  </tr>
  <tr>
    <td><img src="docs/gallery/muhammad.png" alt="محمد in ink on paper"></td>
    <td><img src="docs/gallery/hubb.png" alt="حب as emerald outlines"></td>
    <td colspan="2"><img src="docs/gallery/pattern.png" alt="Seamless zellige pattern of سلام"></td>
  </tr>
</table>

## What is square Kufic?

**Square Kufic** (*al-kufi al-murabba'*) is a geometric style of Arabic calligraphy that has been
around for more than 800 years. You can see it in the tilework of Isfahan, Bukhara and the Alhambra.
Letters are built on a strict grid: every stroke is one cell wide and every gap is one cell wide.
The word is then wrapped around a square and turned 90° on each side.

Designing it by hand takes hours of graph paper. **Murabba does it in milliseconds**, and the result
is real vector art you can put on a logo, a t-shirt, a mosque poster, a wedding card or your GitHub profile.

## Features

- ✍️ **Real Arabic shaping.** Contextual letter forms (initial, medial, final, isolated), the لا ligature, right-to-left layout, and mixed Arabic + Latin text. Persian, Urdu, Kurdish, Pashto, Sindhi and Maghrebi (Hassaniya, Darija) letters work too.
- 🔣 **Digits and punctuation.** Latin, Arabic-Indic and Persian digits, `! ? ¡ ¿ ؟ ، ؛ : · • ' " …`, dashes, brackets, `<>`, `«»` `‹›`, `°`, `& @ # % + = / × ÷ _ \ | ^ ~` `$ € £ ¥` and `© ® ™`, so a brand, a handle or a year is drawn whole. Brackets and quotes turn round in Arabic text, as they do in print. Anything without a glyph is named, never dropped silently.
- 🪄 **Automatic kashida.** Joins are stretched the way a calligrapher would, so short words still fill the square.
- 🌀 **Recursive compositions.** The word spirals into smaller copies of itself down to a concentric-square centre.
- 🧩 **4 layouts.** Square, Line, Mirror, and a seamless Pattern for backgrounds and textiles.
- 🎨 **9 themes × 4 cell styles.** Lapis & Gold, Zellige, Sahara Night, Neon, Chinguetti and more, drawn as solid, tiles, dots or outline.
- 🎬 **Animated SVG export.** The composition builds itself tile by tile. It works anywhere SVG does, including a GitHub README.
- 🔗 **Shareable links.** Every design lives in the URL.
- 🌍 **Arabic and English interface.**
- ⚡ **Zero dependencies.** No build step, no server, no tracking. It runs offline once loaded.

## Quick start

**In the browser:** open **[vallomar.github.io/murabba](https://vallomar.github.io/murabba/)**, type a word, and download.

**Run it locally:**

```bash
git clone https://github.com/vallomar/murabba.git
cd murabba
python3 -m http.server 8000     # or: npx serve
# open http://localhost:8000
```

## Command line

Make logos in a script or a CI pipeline (Node 18+):

```bash
node cli.js "عمر" > omar.svg
node cli.js "سلام" --theme zellige --style tile --depth 4 > salam.svg
node cli.js "KUFI" --theme neon --style dot --animate > kufi-animated.svg
node cli.js "نواكشوط" --layout band --no-frame --px 2048 > nouakchott.svg
echo "شنقيط" | node cli.js - --theme=chinguetti > chinguetti.svg   # word from stdin, --name=value form
```

| Option | Values | Default |
|---|---|---|
| `--layout` | `square` · `band` · `mirror` · `tile` | `square` |
| `--theme` | `lapis` · `zellige` · `ink` · `desert` · `emerald` · `neon` · `terra` · `mono` · `chinguetti` | `lapis` |
| `--style` | `solid` · `tile` · `dot` · `outline` | `solid` |
| `--depth` | `1`–`5` (recursion levels) | `3` |
| `--kashida` | minimum band width in cells (0–200), or `auto` | `auto` |
| `--animate` | animated SVG | off |
| `--no-frame` | remove the outer frame | frame on |
| `--transparent` | no background, for overlaying on your own colours | background on |
| `--px` | output width in pixels | `1024` |
| `--bg`, `--color` | your own background and ink colours, as hex (`#0d2252`, `#fff`, or `fff` without the `#`, which an unquoted shell word would drop as a comment) | the theme's |
| `--margin` | empty space around the design, in cells (0–100) | about 6% of the design |
| `--title`, `--no-title` | the SVG's accessible name (what screen readers say), or none | the word |
| `--out`, `-o` | write to this file instead of stdout | stdout |

Run `node cli.js --list-themes` to see every theme with its colours (`--list-styles` and `--list-layouts` do the same for styles and layouts), and `node cli.js --version` to print the installed version.

## Use it as a library

```js
import { compose, renderSVG } from './src/core/index.js';

const art = compose('محمد', { layout: 'square', depth: 3 });
const svg = renderSVG(art, { theme: 'desert', style: 'tile', animate: true });
document.body.innerHTML = svg;
```

`compose()` returns a list of cells `{ x, y, s, g }`, so you can also render them with Canvas, WebGL,
a laser cutter, Minecraft blocks or an LED matrix.

## Put an animated Kufic logo on your GitHub profile

1. Design your name on the [live site](https://vallomar.github.io/murabba/) and click **Animated SVG**.
2. Commit the file to your `username/username` profile repo.
3. Add it to your README:

```markdown
<p align="center"><img src="murabba-omar-animated.svg" width="320"></p>
```

## How it works

```
"عمر"  →  tokenize  →  joining forms  →  glyph grids  →  band  →  layout  →  SVG
            (لا)       ini/med/fin/iso    7-row cells     + kashida   pinwheel
```

1. **Shaping** ([`shape.js`](src/core/shape.js)): splits the text, merges لا, works out each letter's joining form, and orders runs right-to-left.
2. **Glyphs** ([`glyphs.js`](src/core/glyphs.js)): each letter form is a tiny ASCII grid that follows the 1-cell stroke and 1-cell gap rule. Letters are drawn as the *rasm* (without dots), as in classical square Kufic.
3. **Band**: glyphs share a baseline. Joined letters connect through it, and extra kashida cells are spread evenly across the joins.
4. **Layout** ([`compose.js`](src/core/compose.js)): the band is written on the four sides of a square, each turned 90° (a pinwheel). The hole in the middle is filled with a smaller copy, and so on, until a concentric-square motif closes the centre.
5. **Render** ([`render.js`](src/core/render.js)): cells become SVG with the chosen theme and style. Solid mode merges everything into one path per colour so there are no hairline seams.

## Roadmap

- [x] Persian and Urdu letters (پ چ ژ گ ی ٹ ڈ ڑ ں ہ ے ۓ ۂ)
- [x] Kurdish, Uyghur and Maghrebi letters (ڵ ڕ ێ ە ۆ ۇ ڭ ݣ ڨ ڢ)
- [x] Pashto and Sindhi letters (ټ ځ څ ډ ړ ږ ښ ګ ڼ ڪ ڦ ٻ ڄ ڊ ڳ ڻ)
- [x] The dotless letters of early Kufic (ٮ ڡ ٯ)
- [x] Punctuation, brackets and symbols, mirrored in Arabic text
- [x] Latin letters with accents or a stroke (é ñ ö Ł Ø Đ) and Icelandic Þ ð
- [ ] Optional dots (*i'jam*)
- [ ] Spiral and eight-point-star layouts
- [ ] Hand-tune glyphs in an in-browser grid editor
- [ ] Export as MP4 / GIF and as laser-cut DXF

Ideas and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Omar ([@vallomar](https://github.com/vallomar)) · Made in Nouakchott, Mauritania 🇲🇷

If Murabba made something beautiful for you, **leave a ⭐** so others can find it.
