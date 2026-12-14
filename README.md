<p align="center"><img src="logo.svg" width="96" height="96" alt="Blue Hour logo"></p>

# Blue Hour

A calm, medium-contrast dark theme for [Obsidian](https://obsidian.md), in blues and violets.

The blue hour is the stretch of twilight when the sky turns a deep, even indigo. The theme aims for the same feeling: calm enough to disappear, so the words are what's left.

## Features

- **Medium contrast.** Blue-violet tinted neutrals with periwinkle and lavender accents. Body text is about 9.7:1 against the page.
- **Matched colors.** Callouts and syntax highlighting share one lightness and saturation, so no color shouts over the others.
- **Typography included.** Instrument Sans for text, Figtree for headings and OpenMono Kinky for code, all embedded. Nothing is loaded from the network.
- **Heading markers.** An accent bar beside each heading fades with depth.
- **Readable highlights.** Highlights, including Obsidian's colored ones, are deep fills with slanted ends, so text and links on them stay legible (body text at least 7.5:1).
- **Highlighter texture (optional).** Make highlights look drawn by a real highlighter pen, subtly or boldly, with controls for the hand: steadiness, speed, ink, handedness and how much each stroke varies.

Blue Hour is designed for **dark mode only** and requires Obsidian 1.10.0 or later.

## Install

Blue Hour isn't in Obsidian's community theme browser yet, so install it by hand:

1. Download `manifest.json` and `theme.css` from the [latest release](https://github.com/aaronhall/obsidian-theme-blue-hour/releases/latest).
2. Put both files in `<your vault>/.obsidian/themes/Blue Hour/`.
3. In Obsidian, choose **Blue Hour** under Settings → Appearance → Themes, with the base color scheme set to dark.

## Customize

Install the [Style Settings](https://community.obsidian.md/plugins/obsidian-style-settings) community plugin, then open Settings → Style Settings → Blue Hour:

- **Palette:** Dusk (default), Tidewater, Ink or Steel
- **Contrast:** soft, medium (default) or crisp
- **Heading markers:** ramp (default), steps or none
- **Heading font:** the name of any font installed on your device (Figtree by default). Leave it blank to match the text font.
- **Sliders:** background depth, text weight, heading scale, code size and content width (applies when "Readable line length" is on)
- **Highlights:** text brightness, link color, shape (slanted by default, rounded or square), highlighter texture (off by default, subtle or bold), hand steadiness, speed, ink, handedness and variation, lightness, color strength and lean

The plugin is optional. Without it you get the defaults. To change the text, interface or monospace font, or the font size, use Settings → Appearance.

## Recommended settings

- **Font size:** 17px (Settings → Appearance → Font size). The theme doesn't force it.
- **Accent color:** the theme sets its own, so Obsidian's accent color picker has no effect.

For a wider text column without Style Settings, add this as a [CSS snippet](https://help.obsidian.md/snippets) (it applies when "Readable line length" is on, and overrides the content width slider):

```css
body {
  --file-line-width: calc(var(--font-text-size) * 38 + 200px);
}
```

## Development

`theme.css` is generated, so don't edit it by hand. Change `blue-hour.config.json` (palette, contrast, fonts, scales, markers) or `src/theme.css`, then build with Node 22 or later (no dependencies):

```bash
node scripts/build.mjs           # build once
node scripts/build.mjs --watch   # rebuild on changes
```

The build writes `theme.css` and a copy into `test-vault/`, a local vault that isn't tracked in git. To explore design options, open `samples/palette-preview.html` in a browser.

- [DESIGN.md](DESIGN.md): the design system and the reasoning behind it
- [AGENTS.md](AGENTS.md): how the project is wired, and known pitfalls

## License and attributions

The theme is released under the [MIT License](LICENSE).

The embedded fonts are **not** covered by the MIT License. Each is licensed under the SIL Open Font License 1.1 and has been trimmed to a Latin subset.

| Font | Copyright | License |
|---|---|---|
| [Instrument Sans](https://github.com/Instrument/instrument-sans) | © 2022 The Instrument Sans Project Authors | [OFL 1.1](fonts/instrument-sans/OFL.txt) |
| [Figtree](https://github.com/erikdkennedy/figtree) | © 2022 The Figtree Project Authors | [OFL 1.1](fonts/figtree/OFL.txt) |
| [OpenMono Kinky](https://github.com/anomalyco/openmono) | © 2015–2026 Renzhi Li, © 2025 Ahmed Hatem, © 2026 Anomaly | [OFL 1.1](fonts/openmono-kinky/OFL.txt) |
