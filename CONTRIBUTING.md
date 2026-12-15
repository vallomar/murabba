# Contributing to Murabba

Thanks for helping make Kufic generative art better! ✦

## Run it locally

No build step and no dependencies. Any static server works:

```bash
git clone https://github.com/vallomar/murabba && cd murabba
python3 -m http.server 8000      # then open http://localhost:8000
npm test                         # node 18+
```

## Most wanted contributions

- **Better glyphs.** Letters live in [`src/core/glyphs.js`](src/core/glyphs.js) as tiny ASCII grids.
  Each one must follow the square Kufic rule: strokes 1 cell wide, gaps 1 cell wide, and ink on the baseline (bottom row).
- **New layouts.** Spirals, octagons, eight-point stars. See [`src/core/compose.js`](src/core/compose.js).
- **New themes.** Add an entry to `THEMES` in [`src/core/render.js`](src/core/render.js).
- **More scripts.** Persian and Urdu letters (پ چ ژ گ), lowercase Latin, Tifinagh…

Please add a test in `tests/` for any change to shaping or layout, and attach a screenshot to your PR.
Gallery images are regenerated with `npm run gallery`.
