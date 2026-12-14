# Agent guide: Blue Hour (Obsidian theme)

Read this before changing anything. `DESIGN.md` explains *what* the theme looks like and *why*; this file explains how the project is wired, how to change it safely, and the traps already found.

## What this is

A dark-only Obsidian theme: medium contrast, blue-violet tinted neutrals, periwinkle/lavender accents, Instrument Sans body, Figtree headings, OpenMono Kinky code. Every color is derived from OKLCH definitions at build time; the fonts are embedded as base64 woff2.

Changes are reviewed visually in Obsidian, usually through screenshots from the person you are working with. Treat screenshots as the source of truth for "does it look right".

## Map

```text
blue-hour.config.json        THE knobs: palette, contrast, depth, fonts, weights, scales, markers, lineWidth
scripts/tokens.mjs           palettes, OKLCH→hex math, config → Obsidian CSS variables
src/theme.css                hand-written rules (selectors), only where no Obsidian variable exists
scripts/build.mjs            fonts + tokens + src → theme.css, and copies into the test vault
scripts/fetch-google-font.mjs  download a Google font's latin + latin-ext woff2 into fonts/<slug>/
fonts/<slug>/                woff2 files + faces.json (what build embeds) + OFL.txt
theme.css                    GENERATED. Never edit by hand.
manifest.json                Obsidian theme manifest (name must stay "Blue Hour")
DESIGN.md                    design system doc (principles, token tables, decisions)
samples/palette-preview.html interactive design tool used to choose the config (see below)
test-vault/                  an Obsidian vault for visual testing (gitignored, local only)
  Showcase.md                exercises every styled element; extend it when you style something new
  Reference/Color science.md link/embed target for Showcase
  .obsidian/themes/Blue Hour/  GENERATED copy written by build. Don't edit.
  .obsidian/snippets/wider-content.css  example user snippet (+200px line width)
```

Files that belong to the user or Obsidian, so leave them alone unless asked: `test-vault/test.md`, `test-vault/.obsidian/workspace.json`, `core-plugins.json`, and any other `.obsidian/*.json` Obsidian creates.

## Build

```bash
node scripts/build.mjs           # once
node scripts/build.mjs --watch   # rebuild on changes (long-running: run it in the background)
```

Node ≥ 22 (uses `import.meta.dirname`); no npm dependencies. The build prints the editor background and contrast ratios. Glance at them after any color change: body ≈ 9–10:1, muted ≈ 5.5–6, faint ≈ 3.3–3.6.

Obsidian may not hot-reload the theme file. Tell the user to run **"Reload app without saving"** from the command palette after a rebuild.

## How the layers fit

1. **Config → tokens.** `typographyVars(cfg)` emits mode-independent variables into `body { }`. `colorVars(cfg)` emits colors into `body.theme-dark { }`. Both selectors are chosen to beat Obsidian's own `body{}` / `.theme-dark{}` declarations (theme CSS loads after `app.css`, and `body.theme-dark` is more specific).
2. **Obsidian's neutral ramp is re-tinted.** `--color-base-00…100` are replaced with our OKLCH neutrals, so every UI surface we don't style explicitly (settings, modals, plugins) still matches. Then semantic variables (`--background-*`, `--text-*`, `--interactive-*`, code, tags, links, headings…) are set explicitly.
3. **Named colors.** `--color-red … --color-pink` (+ `-rgb` triples) are our matched-lightness extended accents. Callouts, the graph and plugins pick them up automatically.
4. **`src/theme.css`** holds only what variables can't do: heading markers, link underline color and offset, text weight, H5/H6 uppercase, the callout wash strength, tabular numbers, line numbers, font smoothing. Theme-private variables are prefixed `--bh-`.
5. **Style Settings.** `settingsCss(cfg)` in `tokens.mjs` writes the `/* @settings */` panel plus a block per dropdown choice (`body.bh-palette-*`, `.bh-contrast-*`, `.bh-markers-*`, `.bh-highlight-text-*`, `.bh-highlight-links-*`, `.bh-highlight-shape-*`, `.bh-highlight-texture-*`, `.bh-highlight-hand-*`). Sliders override `--bh-depth`, `--bh-weight`, `--bh-heading-scale`, `--bh-code-scale`, `--bh-line-width`, `--bh-highlight-lift`, `--bh-highlight-chroma`, `--bh-highlight-lean`, and the highlighter hand: `--bh-highlight-steadiness`, `--bh-highlight-speed`, `--bh-highlight-ink` and `--bh-highlight-variation` (all 0 to 1, 0.5 = the texture as designed), and the strikethrough trio `--bh-strike-fade`, `--bh-strike-thickness`, `--bh-strike-highlight`. Anything they affect must be a `calc()`/`var()` of those, not a baked number. Defaults come from the config; slider ranges are in `SLIDERS`, `HIGHLIGHT_SLIDERS`, `PEN_SLIDERS`, `PEN_VARIATION` and `STRIKE_SLIDERS`. The hand only scales the base amounts each texture level sets (`TEXTURES`), and Off sets none, so Off must stay unaffected by those sliders. The per-highlight formulas live in the highlight rule in `src/theme.css` (`--bh-hl-*`); the random numbers, gap streaks and Live Preview join rules are generated (`highlightVariationCss`, `highlightJoinCss`). The **Heading font** text field (`variable-text`, `quotes: true`) sets `--bh-heading-font` to an installed font name. It only exists when `fonts.heading` is set, and Style Settings writes a cleared field as an empty value (see DESIGN.md for why that falls back to the text font).

**Rule: prefer an Obsidian variable over a selector.** The full variable reference is in the official docs repo (`obsidianmd/obsidian-developer-docs`, `en/Reference/CSS variables/`). Never hard-code a hex in `src/theme.css`; add a token in `tokens.mjs` instead.

## Common changes

**The user pastes a selection string from the preview**, for example:

```text
palette=dusk font="IBM Plex Sans" heading="IBM Plex Serif" mono="OpenMono Kinky" contrast=medium weight=400 size=18 depth=0.015 headingScale=0.5 codeScale=0.86 markers=ramp
```

Map it into `blue-hour.config.json`:

| String key | Config | Notes |
|---|---|---|
| `palette`, `contrast`, `depth`, `weight`, `headingScale`, `codeScale`, `markers` | same names | `markers` supports `ramp`, `steps`, `none` (pips/labels exist only in the preview) |
| `font` | `fonts.text` | also used for the interface unless `fonts.interface` is set |
| `heading` | `fonts.heading` | `"same"` → omit `fonts.heading` |
| `mono` | `fonts.mono` | |
| `size` | `recommendedFontSize` + `test-vault/.obsidian/appearance.json` `baseFontSize` | Obsidian's own setting. The theme never forces font size. |
| (implicit) | `headingWeight`, `headingSizeAdjust` | take `hw` / `hs` for that font from `SERIF_HEADINGS` in the preview HTML. Single-weight fonts need `headingWeight: 400`. Sans fonts have no `hw`: omit `headingWeight` to get per-level weights. |

**New font.**
- Google: `node scripts/fetch-google-font.mjs "Family Name" "ital,wght@0,400..700;1,400..700"`. Use the axis ranges the family actually supports, or Google returns 400. Then add its OFL: `curl -sL -o fonts/<slug>/OFL.txt https://raw.githubusercontent.com/google/fonts/main/ofl/<slugwithouthyphens>/OFL.txt`.
- Non-Google: subset with `pipx run --spec "fonttools[woff,unicode]" pyftsubset …` (see `fonts/openmono-kinky/faces.json` for the exact unicode ranges used), put the woff2 files in `fonts/<slug>/`, and hand-write `faces.json`.
- Embed only the weights and styles actually used. Size matters, since everything is base64 in one file (currently ~507 KB).

**New palette or contrast level.** Edit `PALETTES` / `CONTRASTS` in `scripts/tokens.mjs` **and** the copies in `samples/palette-preview.html`, which are deliberately duplicated so the preview stays a standalone file. Then update the token tables in `DESIGN.md`. Regenerate the values with:

```bash
node -e 'import("./scripts/tokens.mjs").then(t=>{const c=t.palette(JSON.parse(require("fs").readFileSync("blue-hour.config.json","utf8")));for(const[k,v]of Object.entries(c))console.log(k,v.hex,t.contrast(v,c.editor).toFixed(2))})'
```

**Styling a new element.** Find the Obsidian variable first. If none exists, add a rule to `src/theme.css` that covers **both** Reading view (`.markdown-rendered …`) **and** Live Preview (`.markdown-source-view.mod-cm6 …`, CodeMirror `.cm-line.HyperMD-*` / `.cm-*` classes). Add an example to `test-vault/Showcase.md`.

## Traps already found (don't rediscover them)

1. **Live Preview applies `max-width` per line.** `--file-line-width` must not use `em`, because code lines (smaller font) come out narrower and heading lines wider. It's `calc(var(--font-text-size) * lineWidth)`.
2. **Live Preview puts heading spacing *inside* the heading line** (`padding-top: var(--p-spacing)`), except for a heading separated from a previous heading by one blank line. The heading marker's `top` mirrors those rules via `--bh-marker-pad`. Reading view uses margins instead. If Obsidian changes those rules, markers will float above headings again.
3. **The heading fold arrow occupies the marker's spot** (~22px left of the text in Reading view, an inline-end-anchored indicator in Live Preview). By design, the marker fades out on hover and while folded, and the arrow takes its place.
4. **Any non-zero `letter-spacing` turns off code ligatures in Chromium.** Keep body and code letter-spacing at 0.
5. **Obsidian hard-codes the callout background at 10%** (no variable). We override `.theme-dark .callout` background to 7%.
6. **Obsidian's accent picker has no effect.** We set `--color-accent*` directly from OKLCH and also set `--accent-h/s/l` to the same color so anything Obsidian derives from HSL still matches.
7. **`"??"` at the start of computed font stacks** comes from Obsidian's `--font-*-override` placeholder. It's harmless, and Obsidian's JS fills it in.
8. **Static heading fonts** have only the weights we embedded (check the range for variable fonts). Headings set `font-synthesis-weight: none`, so a missing weight falls back to the nearest real one rather than a smeared fake bold. Check `faces.json` when changing `headingWeight`.
9. **`playwright` can't open `file://` URLs.** Serve with `python3 -m http.server` in the background.
10. **Linter and scanner flags in generated or embedded content can be false positives.** Examples: "secrets" matching `BA` inside base64 or unicode ranges, and complexity warnings on the RGB→HSL formula.
11. **Obsidian never applies `--font-weight` to ordinary text** (1.15.1), only to bold and headings. `src/theme.css` applies it to note content and pins code to 400, because OpenMono Kinky has no 430 and would jump to 500.
12. **Surfaces must compute to `rgb()`.** Obsidian mobile's status bar color parser can't read `oklch()` or `color()`, so the depth slider works through `rgb(calc(…))`.
13. **The line number gutter sits inside the text column**, so widening its margin narrows the text; offset it with an equal negative start margin. Sidebar notes have only 20px margins, so keep that to `.mod-root`. Obsidian sets the gutter color with `!important`, and padding on `.cm-gutterElement` also grows CodeMirror's hidden spacer row (use `top`).
14. **Live Preview draws the selection behind the text** (CodeMirror's selection layer, `above: false`). Anything with an opaque background, such as a highlight, hides the selection there, so highlight fills stay half transparent. In Reading view, `::selection` paints on top instead. Obsidian's highlight rule also comes after its link rule, which turns internal links inside highlights into plain text unless we re-assert `--link-color`. In Live Preview, hidden markup (`==`, `**`, `[[`) leaves `img.cm-widgetBuffer` + empty `span[contenteditable=false]` + `img.cm-widgetBuffer` between the spans of one highlight, so adjacency selectors must account for it. Read the real DOM with `obsidian dev:dom selector=…` (Obsidian's CLI) rather than guessing; it reads whatever note is open, so check it's Showcase before saving or using the output.
15. **Highlight masks with the texture on are "box minus cuts"** (`mask-composite: subtract`). The browser snaps mask layers to pixels and clips each one to border-radius, so a cut that ends exactly at the box's edge, or a rounded corner, leaves a hairline or a faint ring. Cuts at the edge must overhang it (triangles are drawn 3x around their diagonal), and textured corners are cuts with `border-radius: 0`. Off keeps the older plain mask via a space toggle (`--bh-pen-plain` / `--bh-pen-textured`). Also: every tilt/drift value is a length, so join rules must set `0em`, not `0`; a unitless `0` inside `max(0em, …)` invalidates the whole mask and the text disappears.
16. **Per-highlight randomness must only use stable positions.** `sibling-index()` within the line (Live Preview) or paragraph/list item (Reading view) is stable; the index of the line or block in the note isn't, because both views drop off-screen parts of long notes, so strokes would change while scrolling.
17. **A strike drawn by a parent is always painted in the parent's color.** A finished task's line comes from the `li` / `.cm-line`, and `<del>` around a `<mark>` draws through it, so no child rule can recolor the line. Struck styling works by fading the *text* colors (`--checklist-done-color`, `--text-normal` inside highlights). Struck highlights lower `--bh-hl-strength`, which scales the fill and the dry-brush gaps.

## Verifying changes

The user's screenshots are the final check, but catch the obvious problems first.

**Ground truth for Obsidian's CSS** is the installed app's stylesheet, not memory:

```bash
ls ~/Library/Application\ Support/obsidian/*.asar   # e.g. obsidian-1.15.1.asar
pnpm dlx @electron/asar extract "$HOME/Library/Application Support/obsidian/obsidian-1.15.1.asar" /tmp/obs-asar
# then search /tmp/obs-asar/app.css for the selectors/variables you're touching
```

**Smoke test** (headless, no Obsidian needed): make a scratch dir (e.g. `.smoke/`, and delete it afterwards) holding `app.css`, the built `theme.css` and a hand-built HTML page. Mark up `body.theme-dark` with Reading view structure (`.markdown-preview-view.markdown-rendered` > `h1…`, `.callout[data-callout]`, `pre > code` with Prism `.token.*`) and/or Live Preview structure (`.markdown-source-view.cm-s-obsidian.mod-cm6.is-live-preview .cm-content > .cm-line.HyperMD-header.HyperMD-header-N`). Serve it and use playwright to screenshot and to measure with `getComputedStyle` / `getBoundingClientRect`.

**Test both views.** The heading-marker bug only appeared in Live Preview, because an earlier smoke test covered Reading view alone.

Say what you verified and how, and what you couldn't. "Checked in a simulated Live Preview with Obsidian 1.15.1's app.css" is useful; "should work" isn't.

## The preview tool

`samples/palette-preview.html` is a self-contained page: a mock Obsidian window with controls for palette, fonts, heading font, code font, contrast, weight, size, background depth, heading/code scale and heading markers. It remembers its state in localStorage, and **Copy selection** produces the string format above. It loads Google Fonts from the network and OpenMono Kinky from `samples/openmono-kinky.css` (base64). Use it to explore options with the user before touching the theme. It isn't a build input.

## Conventions

- Explain changes in plain language: what changed, why, what was verified. Lead with the outcome.
- Keep `DESIGN.md` in sync when a design decision changes (token tables, type scale, marker behavior, known tradeoffs).
- Version: bump `manifest.json` `version` for anything shipped beyond the test vault.
- The repository is public, so keep personal details out of committed files.
- To release: bump the version, build, commit and push, then `gh release create <version> manifest.json theme.css`. The tag must equal the manifest version, with no `v` prefix.
- `build.mjs` writes the MIT and font license notices into `theme.css` from `LICENSE` and `fonts/*/OFL.txt`. Every embedded font needs its `OFL.txt`.
