# Blue Hour: design system

A calm, medium-contrast dark theme for Obsidian, in blues and violets.

The blue hour is the stretch of twilight when the sun is just below the horizon and the sky turns a deep, even indigo. Nothing is harsh. The theme aims for the same feeling: calm enough to disappear, so the words are what's left.

## Principles

1. **One system, not a collection of colors.** Every color comes from a single definition in OKLCH, a color space where equal numeric steps look equal. Surfaces and text share one hue; accents share one lightness and saturation. Colors that were never designed together are the main reason themes feel incoherent.
2. **Color carries meaning, typography carries hierarchy.** Headings, bold and italics are not colored. Color is reserved for things you act on (links, tags, the cursor) and for status (callouts).
3. **Medium contrast.** Body text is about 9.7:1 against the editor, well above the strict accessibility bar (7:1) but far from white-on-black (21:1), which strains the eyes over long sessions.
4. **Depth is encoded with lightness, never hue.** Hue has no natural order. Nobody reads green as "deeper" than orange, so hue can't communicate nesting. Lightness can.
5. **Use Obsidian's variables first.** The theme sets Obsidian's own CSS variables wherever one exists and only writes selectors when nothing else works. This keeps it robust across Obsidian updates and plugins.

## Color

### Neutrals

One hue (272, a blue-violet) at low saturation (chroma 0.02), placed on a lightness scale. The same tint runs through every surface, border and piece of text, which is what makes the UI feel like one material.

Values are for the current config (`dusk`, `medium`, depth +0.015). Contrast is the WCAG 2 ratio against the editor background.

| Token | Hex | L | C | H | Contrast | Used for |
|---|---|---|---|---|---|---|
| sidebar | `#141720` | 0.205 | 0.020 | 272 | 1.06 | sidebars, tab bar, title bar, ribbon |
| code | `#151822` | 0.212 | 0.020 | 272 | 1.04 | code blocks and inline code (inset, slightly darker) |
| **editor** | `#191c26` | 0.230 | 0.020 | 272 | 1.00 | the page |
| raised1–3 | `#1b1e28` → `#1f222d` | 0.238–0.255 | | | | popovers, alternate surfaces |
| field | `#22252f` | 0.265 | | | 1.10 | inputs |
| borderSubtle | `#242732` | 0.275 | | | 1.14 | dividers, code borders |
| border | `#292c37` | 0.295 | | | 1.22 | default borders, rules |
| borderStrong | `#30343f` | 0.325 | | | 1.36 | hover borders |
| borderFocus | `#3e424d` | 0.380 | | | 1.69 | focus borders |
| faint | `#6c707b` | 0.545 | | | 3.41 | list markers, comments, H6; struck text fades toward it |
| muted | `#9396a1` | 0.675 | | | 5.75 | metadata, blockquotes, H5, UI labels |
| **normal** | `#c1c4cc` | 0.820 | | | 9.68 | body text |
| heading | `#d1d4dc` | 0.870 | | | 11.40 | headings, bold, inline title |

Text carries a little less chroma than surfaces (×0.6 for body text). The tint is felt rather than seen.

### Accents

| Token | Hex | L | C | H | Contrast | Used for |
|---|---|---|---|---|---|---|
| **accent** (periwinkle) | `#8ea8ee` | 0.740 | 0.105 | 268 | 7.26 | links, cursor, checkboxes, buttons, heading markers |
| accent-1 / accent-2 | `#9ab5fb` / `#acc3fe` | 0.78 / 0.82 | | | | hover states |
| **secondary** (lavender) | `#b896df` | 0.730 | 0.110 | 305 | 6.80 | tags, default highlight hue, blockquote rule, code keywords |

### Extended accents

Matched lightness (0.755) and chroma (0.095); only the hue changes. That's why callouts and syntax colors sit together as siblings instead of competing: no single color is brighter than the rest.

| red | orange | yellow | green | cyan | blue | purple | pink |
|---|---|---|---|---|---|---|---|
| `#e59799` | `#df9f74` | `#c9ac66` | `#83c190` | `#5cc1cc` | `#81b4ea` | `#b9a2e3` | `#db97bd` |
| 18° | 55° | 88° | 150° | 205° | 250° | 300° | 345° |

These replace Obsidian's `--color-*` (and `--color-*-rgb`), so callouts, the graph view and plugins pick them up automatically.

### Syntax highlighting

| Role | Color |
|---|---|
| keywords | secondary (lavender) |
| functions | accent (periwinkle) |
| strings | green |
| numbers, values | orange |
| types, properties | cyan |
| tags | pink |
| comments | faint, italic |
| punctuation, operators | muted |

## Typography

| Role | Face | Notes |
|---|---|---|
| Body + interface | **Instrument Sans** (variable 400–700) | weight 430; bold = 670 (`--bold-modifier: 240`) |
| Headings + inline title | **Figtree** (variable 400–700) | a rounder sans than the body; weight steps down by level |
| Code | **OpenMono Kinky** 400/500/700 + italic | code ligatures on (`=>`, `!==`, `<=`) |

All three are embedded in `theme.css` (SIL Open Font License), trimmed to Latin characters.

- **Size.** 17px recommended (set in Settings → Appearance → Font size; the theme doesn't force it).
- **Line height** 1.6. **Line length** 38 × body font size (646px at 17px, about 70 characters) when "Readable line length" is on. Measured against body text size, not `em`, so code and heading lines in Live Preview get the same width as body text. `lineWidth` in the config sets the default; readers can change it with the content width slider (30 to 80) or a snippet (see the README).
- **Dark-mode rendering.** Grayscale antialiasing on macOS so light-on-dark text doesn't look heavier than its weight.
- **Letter spacing** stays at 0 for body and code. Any non-zero letter spacing makes Chromium turn off code ligatures.

### Heading scale

Heading size = `1 + (base − 1) × headingScale`. With `headingScale: 0.5` the scale is deliberately flat. Weight and the markers do the work, so headings don't shout.

| | Inline title | H1 | H2 | H3 | H4 | H5 | H6 |
|---|---|---|---|---|---|---|---|
| Size | 1.55em | 1.375em | 1.225em | 1.1em | 1.025em | 0.9em | 0.85em |
| Weight | 680 | 660 | 640 | 620 | 620 | 650 | 600 |
| Color | heading | heading | heading | heading | heading | muted | faint |
| Style | | | | | | UPPERCASE, +0.06em | UPPERCASE, +0.06em |

### Heading markers

Each heading gets a 3px accent bar in the left margin, on its first line. Depth is encoded in **lightness**: the bar fades from full strength at H1 to 32% at H6 (1, .8, .64, .5, .4, .32). Siblings get identical bars, so adjacent same-level headings are easy to spot.

The bar sits exactly where Obsidian draws the heading fold arrow. On hover, and while a section is folded, the bar fades out and the arrow takes its place, so the marker becomes the fold control instead of colliding with it.

Styles (`markers` in the config): `ramp` (current: one column, fading), `steps` (bars also step toward the text as depth increases), `none`. In `steps`, the H1 bar sits 59px left of the text, so the upper levels can be clipped where the margin is narrower than that.

Known limit: a vertical line running down an entire section (a "section rail") isn't possible from CSS. Obsidian renders a note as a flat list of blocks, with nothing that groups a section's content under its heading.

## Surfaces and components

- **Callouts.** A 7% wash of the callout color (Obsidian's default is 10%), with a 1px border at 18%. Radius 8px.
- **Code.** Inset (darker than the page), with a 1px subtle border and 6px radius. Code size is 0.86 of body text.
- **Links.** Accent color with a 40%-opacity underline, offset 3px, that firms up on hover. Unresolved links are dimmed (65%) with a dashed underline.
- **Tags.** Lavender text on a 13% lavender pill.
- **Highlights.** Dark fills, not washes. A see-through wash of a light accent lifts the dark page so much that text on it lost about half its contrast (body text 9.7:1 → 5.2:1; links under 4:1). Instead every highlight is a fill 0.12 lighter than the page at chroma 0.05: lavender for `==plain==`, and the extended-accent hues for Obsidian's colored highlights (`==🔴red==` etc.). Text inside is the heading color. Links keep the link color (Obsidian would turn internal ones into plain text). The fills are emitted half transparent with the color chosen so the result lands on the target, because CodeMirror draws Live Preview's selection *behind* the text and a solid fill would hide it. Worst case with the defaults: highlight text 7.5:1, links 4.75:1; the build prints these ratios. The fill is computed in CSS (relative color syntax) so the lightness and strength sliders apply live; engines without it (iOS before 18) get a plain 20% wash instead.
- **Highlight shape.** `slanted` (default), `square`, or `rounded` (4px corners). Slanted: each end leans by the lean slider, default 0.22em, with 3px corners; the Handedness setting picks which way (right-handed `/`, left-handed `\`). The fill is one plain background color and the slanted ends are cut out with a mask, repeated on every wrapped line. (An earlier version drew the ends as separate translucent background layers, which left a hairline seam where they met; mask layers can overlap without doubling up.) Padding is offset by a negative margin, so changing shape never reflows text; the cost is that big leans reach into neighboring punctuation, hence the 0.4em cap. In Live Preview one highlight is several spans wherever formatting changes inside it, and each piece of hidden markup leaves three elements between them, so spans of the same color separated by one or two of those groups are treated as one highlight (generated by `highlightJoinCss` in `tokens.mjs`). Known limits: two same-color highlights in one paragraph with only plain text between them get square facing ends, and a highlight ends square after an external-link icon (the icon is a background image, so that span keeps a flat fill).
- **Highlighter texture** (experimental: `off` by default, `subtle`, `bold`). Makes highlights look hand-drawn. Everything is grayscale or reuses the fill, so it works for every color. *Subtle*: fibrous top and bottom edges (two rough-edged tiles, 159px and 178px wide, so the pattern rarely repeats), faint horizontal ink streaks, a little pooling where the pen starts and stops, varied lean. *Bold* (inspired by photos of real highlighter and marker strokes): the band is taller than the text (padding above and below, which doesn't change line spacing), sits a little high or low, tilts, has a long smooth wobble on top of the fibers, overshoots the end of the words (barely the start, since overshooting the start would paint over the previous word), has dry-brush gaps (dark tapered streaks), a denser second pass over part of its length, and stronger pooling. Wobble and tilt are mask cuts, and masks cut text too, so they stay in the extra margin: when a setting makes them reach further than the defaults do, the band grows by the difference. Streaks and the second pass are backgrounds, behind the text. In Live Preview, pieces of one highlight share their vertical placement, don't tilt, meet their rough edges at the join (the tiles start or end there) and get one second pass, at the start, so joins don't step.
  - **The hand.** Four sliders and a dropdown shape the texture. Each texture level sets base amounts (`TEXTURES` in `tokens.mjs`) and the sliders scale them, so with the texture off they do nothing, and at their defaults (0.5) the texture looks as designed. *Hand steadiness* scales how deep the edges wobble, how far the band tilts and how far it drifts above or below the text (0 shaky, up to 1.6x; 1 steady, a clean band). *Hand speed* stretches the wobble (slow: tiles at half length, jittery; fast: 1.5x, smoother), adds dry-brush gaps, shrinks the pools and runs further past the last word (capped at 0.4em, so it never covers more than the next character or two). *Ink* goes from dry (no pooling or second pass, twice the gaps) to wet (pools 1.5x longer, no gaps, the second pass and pools 15% denser). *Handedness* mirrors the slanted ends. *Variation* sets how much each highlight differs from the next (up to 1.5x the designed spread): tilt, overshoot, lean, height, the second pass's side and width, the gaps, and which stretch of the edge and streak tiles shows. At 0 every stroke is identical.
  - **How highlights differ.** Each highlight hashes its position among its siblings, the number of siblings and its color into random numbers (`sibling-index()`, `sin()` and `mod()`; `highlightVariationCss` in `tokens.mjs`). Position is within its line in Live Preview and within its paragraph or list item in Reading view, never within the note, because both views only keep the visible part of a long note in the page, so a note-wide position would change while you scroll and the strokes would jump. Engines without `sibling-index()` (it's in Chrome 138+, so iOS may lack it) fall back to three fixed variants by position. Known limit: in Live Preview, same-color highlights alone on consecutive lines (an equation glossary, say) look the same, because nothing CSS can see tells those lines apart.
  - **How it's drawn.** With the texture on, the mask is the whole box minus every cut: the end triangles, the tilt, the rough edges (as "bites": what the pen missed) and the rounded corners. Cuts don't need to cover the box, so steadiness can scale the wobble freely. Cuts at the box's edge overhang it (a triangle cut is drawn three times as big around its diagonal), because the browser snaps mask layers to pixels and a cut that ends exactly at the edge leaves a hairline. Corners are cuts too, because the browser clips each mask layer to border-radius, and a clipped box minus a clipped cut leaves a faint ring. With the texture off, the theme keeps the plain mask it had before (ends and middle, added together); a CSS "space toggle" (`--bh-pen-plain` / `--bh-pen-textured`) picks one.
  - **Contrast.** Where the second pass meets an ink pool, text drops to 5.7:1 and links to 3.6:1 at the default ink, and to 5.5:1 and 3.5:1 at the wettest (the cap is set so text stays at 5.5:1; the build prints it). On very short highlights both pools can overlap: about 5.2:1 for text at the wettest. Subtle's light streaks aren't counted.
- **Selection.** A deep, saturated accent (`oklch(0.45 0.15 <accent hue>)` at 50%) rather than a light wash, for the same reason: selected text 6.8:1, and a selection over a highlight still gives 6.3:1 for text (4:1 for links).
- **Tables.** Tabular numerals so numbers line up.
- **Strikethrough and finished tasks.** One treatment for both: the text fades 75% of the way from its own color toward faint (`color-mix` in OKLab, so a struck heading stays a little brighter than struck body text, and nothing drops below faint's 3.4:1), and the line is drawn in that same faded color at 0.08em (about 1.4px at 18px), twice Instrument Sans's own hairline. A highlight inside either fades with it: its text by the same amount, its fill to half strength, and it loses the texture's ink streaks, which have a fixed strength. That keeps a highlighted to-do recognizable once it's done but no longer loud; before, the highlight reset the text to the bright heading color, so a finished highlighted task was brighter than an unfinished plain one, with a faint gray line across it. Links, inline code and tags keep their own colors, as Obsidian already did in finished tasks. Obsidian draws a finished task's strike from the list item, and a strike drawn by a parent always takes the parent's color, which is why the fade works through the colors rather than the line. Known limit: in Reading view `==a ~~b~~ c==` fades the whole highlight, because CSS can't see the plain text beside the `<del>`, so it can't tell that apart from `==~~b~~==`; Live Preview fades only the struck piece.
- **Line numbers.** Meant to be found when wanted and ignored otherwise: 10px in the code font, at 55% of the faint color blended into the page. That is deliberately below text contrast. In the main area on desktop and tablet they sit 30px further out than Obsidian's default, without narrowing the text.

## User settings

With the [Style Settings](https://community.obsidian.md/plugins/obsidian-style-settings) plugin, readers can change palette, contrast, heading markers, heading font, background depth, text weight, heading scale, code size and content width, and under Highlights: text brightness, link color, shape, highlighter texture with the hand settings (steadiness, speed, ink, handedness, variation), lightness, color strength and lean, and under Strikethrough and finished tasks: how far they fade, line thickness, and how much of a highlight stays. The values in `blue-hour.config.json` are the defaults, and everything described above is the default look. Without the plugin nothing is adjustable and nothing changes.

No other fonts are embedded, because every one would add to `theme.css`. Obsidian's Appearance settings already swap the text, interface and monospace fonts for installed ones, but nothing there reaches headings. The **Heading font** field fills that gap. It's a free-text font name, put first in the heading stack: `var(--bh-heading-font), "Figtree", …`. A name that isn't installed falls through to Figtree. A cleared field leaves the stack starting with a comma, which is invalid, so headings inherit the text font, including any Appearance override. Heading sizes and weights are tuned for Figtree, so other faces may need the heading scale slider.

## Building and changing things

```text
blue-hour.config.json      the choices (palette, contrast, fonts, scales, markers)
scripts/tokens.mjs         palettes + OKLCH math → Obsidian variables
src/theme.css              hand-written rules (markers, links, callouts…)
scripts/build.mjs          embeds fonts, writes theme.css (+ copy into test-vault)
scripts/fetch-google-font.mjs   pulls a Google font's Latin subsets into fonts/
samples/palette-preview.html    the interactive preview used to make these choices
test-vault/                     local Obsidian vault with Showcase.md (not in git)
```

- Build once: `node scripts/build.mjs`. Rebuild on every change: `node scripts/build.mjs --watch`.
- **Changing a selection string from the preview** means editing `blue-hour.config.json`. The keys map 1:1, except that `heading` → `fonts.heading`, `mono` → `fonts.mono`, `size` is Obsidian's font-size setting, and the heading weight comes from the preview's per-font defaults. Serif fonts have one weight (set `headingWeight`); sans fonts step down by level (omit it).
- **Adding a font.** Google fonts: `node scripts/fetch-google-font.mjs "Family Name" "wght@400..700"`, then reference it in the config. Other fonts: drop woff2 files in `fonts/<family-slug>/` with a `faces.json` (see `fonts/openmono-kinky/`).

## Known tradeoffs

- **Dark mode only.** In light mode Obsidian's default light theme shows through, with Blue Hour's fonts and sizes.
- **Obsidian's accent color picker has no effect.** The accent is defined in OKLCH and HSL can't express it faithfully. The theme sets Obsidian's HSL accent variables to the same color so anything derived from them still matches.
- **Theme size is about 507 KB**, mostly embedded fonts.
- **The depth slider is a close approximation.** Surfaces are computed in CSS as straight-line `rgb()` functions of depth: exact at the default, within 1/255 of the true OKLCH color elsewhere.
- **The sliders can lower contrast.** At the lightest background, the faintest text can fall to about 2.6:1.
- **The preview and the theme each carry a copy of the palette definitions.** The preview (`samples/palette-preview.html`) is a design tool, not a build input.
