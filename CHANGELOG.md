# Changelog

## [Unreleased]

### Fixed
- A shared link did not keep the Animate switch, so a logo shared with the animation off opened animated; the link now carries `a=0` when it is off (older links, without `a`, still open animated).
- `--bg #fff` typed without quotes lost its colour, because the shell reads an unquoted `#` as the start of a comment, and the CLI only said `--bg needs a value`. `--bg` and `--color` now take the hex without the `#` (`--bg fff`), and the message says to quote it or leave the `#` out.
- Letters with a stroke through them (`Ł` `Ø` `Đ` `Ħ` `Ŧ`) were left out, since they have no accent to strip, so `Łódź` came out as ODZ; they now use their base letter (LODZ, ORESUND, DORDE). The Icelandic `Þ` and `ð` are drawn as TH and D, so `Þór` is THOR.
- An option given twice (`--theme neon --theme mono`, as when a shell alias sets one and you type another) used its first value; it now takes the last one, as most commands do.
- `--out` into a folder that does not exist, or naming a folder, failed with a bare `ENOENT` or `EISDIR`; it now says the folder does not exist, or asks for a file name such as `out/logo.svg`.
- `murabba عمر | head -c 200`, or any reader that stops early, crashed the CLI with an `EPIPE` stack trace; it now exits quietly.
- Several words typed without quotes (`murabba Hello World`) drew only the first one; they are now joined with a space, as if quoted. `-` next to another word now stops with a message, since `-` reads the word from stdin.
- The web page now says which characters it left out (an emoji, `©`...) under the logo, in English or Arabic, as the CLI does; they used to vanish from the logo without a word.
- Full-width letters, digits and marks (`ＫＵＦＩ２０２６！`), which Chinese, Japanese and Korean keyboards type, were all left out; they are now drawn like the ordinary ones, and the full-width space is a word gap.
- `ß`, `Œ`, `Æ` and the typographic ligatures `ﬁ` `ﬂ` `ﬀ` `ﬃ` were left out, so `Straße` came out as STRAE and `Œuvre` as UVRE; they are now drawn as the letters they stand for (STRASSE, OEUVRE, FINE).
- Several neon logos inlined in one web page now each keep their own glow: the filter was always called `glow`, so every logo after the first used the first one's blur.
- An option given an empty value (`--out ""`, `--theme=`) now says `--out needs a value`; `--out ""` used to fail with `cannot write : ENOENT`.
- Accented Latin letters (é, ñ, ç, ö, â...) were left out, so `Café` was drawn as CAF; they now use the glyph of their base letter.
- A shared link with `f=false` (or `off`, `no`) kept the frame on, because only `f=0` turned it off; these now turn it off too.
- A shared link with a long text was cut at 60 UTF-16 units, which could split an emoji in half and leave a broken character; it is now cut at 60 characters.
- `murabba -` typed at a terminal with nothing piped in waited forever without a word; it now stops and shows how to pipe the word in.
- `compose(2026)` and `compose(null)` threw `text.trim is not a function`; a number is now drawn as its digits, and a missing word gives the same empty result as `""`.
- Several spaces in a row (a double space pasted by mistake, a tab, a line break) now make one word gap; each space used to add its own gap, so `عمر   علي` was drawn with a gap three times too wide.
- A Latin phrase inside Arabic text kept its letters but swapped its words (`مرحبا Hello World` drew "World Hello"); the words now stay in order, as they do in an Arabic sentence.
- `renderSVG` now escapes the colours of a theme object passed in by the caller (a value such as `#000" onload="…` used to land in the SVG as an attribute), falls back to Lapis colours when the palette is empty (it wrote `fill="undefined"`), and no longer treats a name like `toString` as a theme.
- `renderSVG` with a negative or non-numeric `margin` wrote a broken `viewBox` (`NaN NaN NaN NaN`) that drew nothing; it now uses the default margin.
- The `tile` layout of a word too short for the pinwheel (one letter with `--kashida 0`) left wide empty gaps between the copies; it now repeats the word at its own size.
- `--out logo.png` (or any name that is not `.svg`) now stops with a message; it used to write SVG text into a file that image viewers could not open.
- Invisible marks in pasted text (right-to-left and left-to-right marks, the zero-width joiner, a byte-order mark) are no longer reported as "left out"; they are simply ignored. The Persian zero-width non-joiner now stops the join as it should (می‌خواهم).
- Text copied out of a PDF often uses Arabic presentation forms (ﻻ, ﷲ, ﺑﺴﻢ); these are now turned back into ordinary letters and drawn, instead of being left out.
- `renderSVG` no longer writes a broken size such as `width="-5"` or `height="NaN"` when given a bad `px`; it falls back to 1024.
- The CLI now says which characters it left out (punctuation, emoji, anything without a glyph), e.g. `murabba: left out "&"`, instead of dropping them silently. The core also exports `unsupported(text)` for the same check.
- A switch given a value (`--animate=yes`) or an unknown short option (`-t`) now stops the CLI with a message; `-t` used to be drawn as if it were the word.
- Shared links are now checked before they are applied: a hand-edited link such as `k=100000` could freeze the page with a huge band, and `th=toString` broke the colours. Bad values now keep the current setting.
- An option given without its value (`murabba عمر --theme`, or `--depth --animate`) now says `--theme needs a value`, instead of complaining about an "undefined" theme or a depth of "--animate".
- `--kashida` is now checked: a value that is not `auto` or a whole number from 0 to 200 stops the CLI with a message, instead of being treated as 0 (or building a huge file).
- The CLI now stops on a misspelt or unknown option such as `--animte`, which it used to ignore silently.
- `murabba --help` now prints the usage to stdout and exits 0; before, it exited with an error unless a word was also given.
- A word too short for the square pinwheel (one letter, or لا) was drawn against the left edge of an over-wide canvas; the canvas now fits it.
- The CLI no longer ignores the word when it comes right after a switch such as `--animate` or `--no-frame`.

### Added
- The per mille sign `‰` and the Arabic `؉` (`5‰`), and the Arabic star `٭`, which marks footnotes and separates headings, drawn as an asterisk.
- The dotless letters `ٮ` `ڡ` `ٯ`, as the earliest Kufic Qurans and the Maghrebi hand write beh, feh and qaf, drawn with the rasm of `ب` `ف` `ق`.
- Superscript and subscript digits (`m²`, `km³`, `H₂O`, `CO₂`) and the fraction characters `½ ¼ ¾ ⅓ ⅛` are drawn as ordinary digits, and fractions as `1/2`; they used to be left out, so `H₂O` came out as HO.
- Pashto and Sindhi letters (`ټ ځ څ ډ ړ ږ ښ ګ ڼ` and `ٻ ڀ ٺ ٽ ٿ ڄ ڃ ڇ ڊ ڌ ڍ ڏ ڪ ڳ ڱ ڻ ڦ`), each drawn with the rasm of its base letter, so a word such as `پښتو` or `ڪراچي` is drawn whole; they used to be left out.
- The Urdu letters with a hamza above, `ۓ` and `ۂ` (`سوۓ`, `خانۂ کعبہ`), drawn as `ے` and `ہ`. Typing `ے` or `ہ` with a separate hamza mark makes these letters under NFC, so such words used to lose a letter.
- The brand marks `©`, `®` and `™`, so a name such as `Murabba®` or `Kufi™` keeps its mark; © and ® are a C and an R inside a square, and ™ is a small TM at the top of the band. They used to be left out.
- The last printable ASCII marks `_` `\` `|` `^` `~`, so every character on a keyboard is drawn: a handle such as `@omar_dev` used to lose its underscore. The underscore is a bar a cell longer than the hyphen, so the two stay apart.
- The middle dot `·` and the bullet `•`, on the middle row, so a line such as `Omar · 2026` or `Kufi • Logo` keeps its separator; both used to be left out.
- The multiplication and division signs `×` and `÷`, on the same middle line as `+` and `=`, so `3×3` or `10÷2` is drawn whole.
- The Spanish opening marks `¡` and `¿`, drawn as `!` and `?` turned upside down, so `¡Hola!` and `¿Qué?` keep both marks.
- The currency signs `$` `€` `£` `¥`, so a price or a name such as `$5`, `10€` or `£20` is drawn whole; they used to be left out.
- The degree sign `°` (`35°`, `45°N`), drawn at the top of the band. The numero sign `№` and the one-character `℃` and `℉` are drawn as `No`, `°C` and `°F`; all three used to be left out.
- Angle brackets `<` `>` and the single guillemets `‹` `›`, mirrored in Arabic text like the other brackets, so `<عمر>` and `‹Kufi›` keep both marks.
- Quotation marks: `"` and the curly `“` `”` `„` hang from the top of the band like the apostrophe, and `‘` and the backtick are drawn as one, so a quoted name such as `“Kufi”` keeps its quotes.
- Glyphs for `&` `@` `#` `%` `٪` `+` `=` `/` `*`, so brand names, handles and slogans such as `AT&T`, `@vallomar`, `#كوفي`, `100%`, `1+1=2` or `24/7` are drawn whole. In Arabic text `٥٠٪` puts the sign on the left of the digits, as Arabic text shows it, while `50%` keeps it on the right.
- Brackets `(` `)` `[` `]` `{` `}` and the guillemets `«` `»`. In Arabic text they turn round as Unicode asks, so `(عمر)` and `«عمر»` enclose the word and `عمر (2026)` keeps the year in its brackets. Punctuation between Arabic and Latin words now sits where the bidi rules put it; a comma between two Latin words stays with them.
- `--title "name"` and `--no-title` CLI options: set the SVG's accessible name (what screen readers say, and what a browser tab shows), for instance a brand name instead of the Arabic word, or leave it out.
- Kurdish (Sorani) letters `ڵ` `ڕ` `ێ` `ە` and the Urdu `ۃ`, drawn with the shape of their base letter (ل ر ي ه ة) and joining the right way, so `کوردە` or `گوڵ` is no longer cut short.
- Dashes and the ellipsis: `–` `‐` `‒` and the minus sign `−` are drawn as `-`, the em dash `—` as a longer bar, and `…` as three dots, so `2020–2026` or `Omar — Kufi` is drawn whole.
- The Urdu full stop `۔` and the Arabic decimal and thousands separators `٫` `٬` (as in `٣٫٥` or `١٬٠٠٠`) are drawn, as a full stop and a comma.
- Apostrophes, straight or curly (`'` `’` `ʼ`), hang from the top of the band, so `O'Neil` or `Qur’an` keeps its mark instead of the CLI reporting it as left out.
- More letters of Urdu, Kurdish, Uyghur and Pashto: the Urdu heh ھ (as in بھائی), the waws ۆ ۇ ۈ ۋ ۉ, the yehs ې and ۍ, and ڥ, each drawn with its base letter's shape and joining the right way.
- Animated SVGs respect the "reduce motion" setting: viewers who turned it on see the finished logo at once instead of every cell spinning in.
- Glyphs for `,` `:` `;` and the Arabic comma and semicolon `،` `؛`, so a name with a place or a date (`نواكشوط، 2026`) is drawn whole.
- Glyphs for `!`, `?` and the Arabic question mark `؟` (which faces the other way, as in print), so a slogan such as `كيف؟` or `Why?` no longer loses its last mark.
- Maghrebi letters, as written in Morocco, Algeria, Tunisia and Mauritania (Hassaniya): ڭ and ݣ (g) are drawn like ك, ڨ and ڧ like ق, and ڢ like ف. A word written only in Arabic Supplement letters (such as ݣ) is now laid out right to left too.
- A typo in an option or a choice now gets a suggestion: `--theme lapiz` says `did you mean lapis?`, `--animte` says `did you mean --animate?`.
- `--bg` and `--color` CLI options: use your own background and ink colours (hex) instead of the theme's, e.g. for brand colours.
- `--margin N` CLI option: the empty space around the design, in cells (`--margin 0` for a tight crop).
- Persian and Urdu digits (۰–۹) are drawn like the Arabic (٠–٩) and Latin ones, so `۲۰۲۶` no longer comes out empty.
- `-o` is accepted as a short form of `--out`: `murabba عمر -o omar.svg`.
- `murabba --list-styles` and `murabba --list-layouts`: print each choice with a one-line description, like `--list-themes` does for themes.
- `murabba -` reads the word from stdin, so it fits in a pipeline: `echo عمر | murabba - > omar.svg`.
- Value options also take the `--name=value` form, e.g. `murabba عمر --theme=neon --px=512`.
- `murabba --version` (or `-v`): print the installed version, handy when reporting a bug.
- `murabba --list-themes`: print every theme with its name and colours, to pick one without opening the source.
- `--out FILE` CLI option: write the SVG to a file instead of stdout.
- `--transparent` CLI switch: export without the theme background, to place the logo on your own colours.
- Persian and Urdu letters: پ چ ژ ی ٹ ڈ ڑ ں ہ ۀ ے (گ was already there).
- Chinguetti theme, after the manuscript libraries of Chinguetti, Mauritania: dark ink and red ochre on aged paper.
- The CLI now stops with a clear message on an unknown `--theme`, `--style` or `--layout`, or an out-of-range `--depth` or `--px`, instead of silently falling back.
- Exported SVGs carry `role="img"` and a `<title>` with the word, for screen readers.

## [1.0.0] - 2026-12-15

### Added
- Square Kufic glyph set for the full Arabic alphabet with contextual joining forms, plus the lam-alef ligature, Latin A–Z and digits.
- Automatic kashida that stretches joins to fill a composition.
- Layouts: recursive square pinwheel, line, mirror and seamless pattern.
- 8 themes and 4 cell styles (solid, zellige tiles, dots, outline).
- Export to SVG, 2048 px PNG and animated SVG, with shareable links.
- Arabic and English interface, and a `murabba` CLI.
