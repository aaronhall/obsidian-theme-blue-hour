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
| faint | `#6c707b` | 0.545 | | | 3.41 | list markers, comments, done tasks, H6 |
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
- **Highlight shape.** `slanted` (default), `square`, or `rounded` (4px corners). Slanted: each end leans by the lean slider, default 0.22em, with 3px corners. All are drawn as three background layers so the ends can lean, and repeated on every wrapped line. Padding is offset by a negative margin, so changing shape never reflows text; the cost is that big leans reach into neighboring punctuation, hence the 0.4em cap. In Live Preview one highlight is several spans wherever formatting changes inside it, and each piece of hidden markup leaves three elements between them, so spans of the same color separated by one or two of those groups are treated as one highlight (generated by `highlightJoinCss` in `tokens.mjs`). Known limits: two same-color highlights in one paragraph with only plain text between them get square facing ends, and a highlight ends square after an external-link icon (the icon is a background image, so that span keeps a flat fill).
- **Selection.** A deep, saturated accent (`oklch(0.45 0.15 <accent hue>)` at 50%) rather than a light wash, for the same reason: selected text 6.8:1, and a selection over a highlight still gives 6.3:1 for text (4:1 for links).
- **Tables.** Tabular numerals so numbers line up.
- **Done tasks.** Faint and struck through.
- **Line numbers.** Meant to be found when wanted and ignored otherwise: 10px in the code font, at 55% of the faint color blended into the page. That is deliberately below text contrast. In the main area on desktop and tablet they sit 30px further out than Obsidian's default, without narrowing the text.

## User settings

With the [Style Settings](https://community.obsidian.md/plugins/obsidian-style-settings) plugin, readers can change palette, contrast, heading markers, heading font, background depth, text weight, heading scale, code size and content width, and under Highlights: text brightness, link color, shape, lightness and color strength. The values in `blue-hour.config.json` are the defaults, and everything described above is the default look. Without the plugin nothing is adjustable and nothing changes.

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
