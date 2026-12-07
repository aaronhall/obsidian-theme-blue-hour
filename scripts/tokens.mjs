// Blue Hour design tokens.
//
// Every color is defined in OKLCH (perceptual lightness, chroma, hue) and
// converted to sRGB hex at build time. The palette definitions and math match
// samples/palette-preview.html, so a selection string copied from the preview
// maps 1:1 onto blue-hour.config.json.

/* ------------------------------------------------------------------ */
/* Color math: OKLCH -> linear sRGB -> hex, with chroma-reduction gamut  */
/* mapping (keeps lightness and hue stable).                            */
/* ------------------------------------------------------------------ */
function oklchToLinear(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
function toLinearClipped(L, C, h) {
  let rgb = oklchToLinear(L, C, h);
  while (!inGamut(rgb) && C > 0) { C = Math.max(0, C - 0.002); rgb = oklchToLinear(L, C, h); }
  return rgb.map((v) => Math.min(1, Math.max(0, v)));
}
const gamma = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const lum = (lin) => 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];

export function color(L, C, h) {
  const lin = toLinearClipped(L, C, h);
  const rgb = lin.map((v) => Math.round(gamma(v) * 255));
  return {
    L, C, h, lin,
    hex: "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join(""),
    rgb: rgb.join(", "),
  };
}
// sRGB hex -> "h, s%, l%" for Obsidian's HSL-based accent plumbing.
export function hslTriple(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h: Math.round(h), s: `${(s * 100).toFixed(1)}%`, l: `${(l * 100).toFixed(1)}%` };
}

export const contrast = (a, b) => {
  const [x, y] = [lum(a.lin), lum(b.lin)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/* ------------------------------------------------------------------ */
/* Palettes (all cool). nh/nc = neutral hue/chroma, bg = editor L.      */
/* ------------------------------------------------------------------ */
export const PALETTES = {
  dusk:      { nh: 272, nc: 0.020, bg: 0.215, accent: [0.74, 0.105, 268], secondary: [0.73, 0.11, 305] },
  tidewater: { nh: 252, nc: 0.022, bg: 0.215, accent: [0.75, 0.10, 248],  secondary: [0.73, 0.10, 292] },
  ink:       { nh: 282, nc: 0.028, bg: 0.200, accent: [0.74, 0.115, 290], secondary: [0.76, 0.09, 232] },
  steel:     { nh: 260, nc: 0.010, bg: 0.220, accent: [0.75, 0.10, 262],  secondary: [0.73, 0.10, 300] },
};
export const CONTRASTS = {
  soft:   { normal: 0.78, muted: 0.645, faint: 0.52 },
  medium: { normal: 0.82, muted: 0.675, faint: 0.545 },
  crisp:  { normal: 0.87, muted: 0.715, faint: 0.575 },
};
// Extended accents: matched lightness + chroma; only hue varies.
export const EXTENDED = { red: 18, orange: 55, yellow: 88, green: 150, cyan: 205, blue: 250, purple: 300, pink: 345 };
const EXT_L = 0.755, EXT_C = 0.095;

/* ------------------------------------------------------------------ */
/* Build the named color set for a config.                             */
/* ------------------------------------------------------------------ */
export function palette(cfg) {
  const p = PALETTES[cfg.palette];
  if (!p) throw new Error(`Unknown palette "${cfg.palette}"`);
  const t = CONTRASTS[cfg.contrast];
  if (!t) throw new Error(`Unknown contrast "${cfg.contrast}"`);
  const bg = p.bg + (cfg.depth ?? 0);
  const n = (L, cScale = 1) => color(L, p.nc * cScale, p.nh);
  const [aL, aC, aH] = p.accent;
  const c = {
    // Surfaces, darkest to lightest
    sidebar:      n(bg - 0.025),
    code:         n(bg - 0.018),
    editor:       n(bg),
    raised1:      n(bg + 0.008),
    raised2:      n(bg + 0.016),
    raised3:      n(bg + 0.025),
    field:        n(bg + 0.035),
    borderSubtle: n(bg + 0.045),
    border:       n(bg + 0.065),
    borderStrong: n(bg + 0.095),
    borderFocus:  n(bg + 0.15),
    // Text
    faint:   n(t.faint, 0.9),
    soft:    n((t.faint + t.muted) / 2, 0.85),
    muted:   n(t.muted, 0.8),
    normal:  n(t.normal, 0.6),
    heading: n(Math.min(t.normal + 0.05, 0.93), 0.6),
    onAccent: n(Math.max(bg - 0.04, 0.12), 1.2),
    // Accents
    accent:    color(aL, aC, aH),
    accent1:   color(aL + 0.04, aC, aH),
    accent2:   color(aL + 0.08, aC * 0.95, aH),
    secondary: color(...p.secondary),
  };
  for (const [name, h] of Object.entries(EXTENDED)) c[name] = color(EXT_L, EXT_C, h);
  return c;
}

/* ------------------------------------------------------------------ */
/* Obsidian variables                                                   */
/* ------------------------------------------------------------------ */
const mix = (hex, pct) => `color-mix(in oklch, ${hex} ${pct}%, transparent)`;
const num = (x) => +x.toFixed(4);

// Mode-independent typography and sizing.
export function typographyVars(cfg) {
  const f = cfg.fonts;
  const k = cfg.headingScale;
  const hs = cfg.headingSizeAdjust ?? 1;
  const size = (base) => `${num((1 + (base - 1) * k) * hs)}em`;
  const stack = (name, fallback) => `"${name}", ${fallback}`;
  // Without headingWeight, weights step down by level (the preview's sans heading defaults).
  const weight = (level) => cfg.headingWeight ?? [680, 660, 640, 620, 620, 650, 600][level];
  return {
    "--font-text-theme": stack(f.text, "ui-sans-serif, system-ui, sans-serif"),
    "--font-interface-theme": stack(f.interface ?? f.text, "ui-sans-serif, system-ui, sans-serif"),
    "--font-monospace-theme": stack(f.mono, "ui-monospace, SFMono-Regular, Menlo, monospace"),
    "--bh-font-heading": f.heading ? stack(f.heading, "ui-sans-serif, system-ui, sans-serif") : "var(--font-text)",
    "--font-weight": cfg.weight,
    "--bold-modifier": cfg.boldModifier ?? 240,
    "--line-height-normal": cfg.lineHeight ?? 1.6,
    // In body-text ems, but resolved against --font-text-size rather than `em`:
    // Live Preview applies max-width per line, so a plain `em` would make code
    // lines (smaller font) narrower and heading lines wider than the text.
    "--file-line-width": `calc(var(--font-text-size) * ${cfg.lineWidth ?? 38})`,
    "--heading-spacing": "2em",
    "--code-size": `${cfg.codeScale}em`,

    "--inline-title-font": "var(--bh-font-heading)",
    "--inline-title-size": size(2.1),
    "--inline-title-weight": weight(0),
    "--inline-title-line-height": 1.2,
    "--inline-title-color": "var(--bh-heading)",
    ...Object.fromEntries([
      [1, 1.75, 1.25, "-.012em"], [2, 1.45, 1.3, "-.008em"], [3, 1.2, 1.35, "-.004em"], [4, 1.05, 1.4, "0em"],
    ].flatMap(([lv, base, lh, ls]) => [
      [`--h${lv}-font`, "var(--bh-font-heading)"],
      [`--h${lv}-size`, size(base)],
      [`--h${lv}-weight`, weight(lv)],
      [`--h${lv}-line-height`, lh],
      [`--h${lv}-letter-spacing`, ls],
      [`--h${lv}-color`, "var(--bh-heading)"],
    ])),
    // H5/H6 are label-style: small caps-height, tracked out, quieter color.
    "--h5-font": "var(--bh-font-heading)", "--h5-size": "0.9em", "--h5-weight": weight(5),
    "--h5-letter-spacing": ".06em", "--h5-color": "var(--text-muted)", "--h5-line-height": 1.4,
    "--h6-font": "var(--bh-font-heading)", "--h6-size": "0.85em", "--h6-weight": weight(6),
    "--h6-letter-spacing": ".06em", "--h6-color": "var(--text-faint)", "--h6-line-height": 1.4,

    ...markerVars(cfg.markers),

    "--hr-thickness": "1px",
    "--blockquote-border-thickness": "2px",
    "--callout-border-width": "1px",
    "--callout-border-opacity": 0.18,
    "--callout-radius": "8px",
    "--code-radius": "6px",
    "--code-border-width": "1px",
    "--tag-weight": 500,
    "--tag-padding-x": ".55em",
    "--tag-padding-y": ".15em",
    "--link-unresolved-opacity": 0.65,
    "--link-unresolved-decoration-style": "dashed",
    "--checklist-done-decoration": "line-through",
    "--metadata-label-width": "9em",
  };
}

// Heading marker styles. offset = distance of the H6 bar from the text;
// step = extra distance per level above H6 (0 = all bars in one column).
function markerVars(style = "ramp") {
  const styles = {
    none:  { "--bh-marker-display": "none", "--bh-marker-offset": "14px", "--bh-marker-step": "0px" },
    ramp:  { "--bh-marker-display": "block", "--bh-marker-offset": "14px", "--bh-marker-step": "0px" },
    steps: { "--bh-marker-display": "block", "--bh-marker-offset": "14px", "--bh-marker-step": "9px" },
  };
  if (!styles[style]) throw new Error(`Marker style "${style}" isn't in the theme yet (have: ${Object.keys(styles).join(", ")})`);
  return styles[style];
}

// Dark-mode colors.
export function colorVars(cfg) {
  const c = palette(cfg);
  const v = {
    // Obsidian's neutral ramp. Most UI surfaces derive from these, so
    // re-tinting the ramp re-tints everything we don't style by hand.
    "--color-base-00": c.editor.hex,
    "--color-base-05": c.raised1.hex,
    "--color-base-10": c.raised2.hex,
    "--color-base-20": c.raised3.hex,
    "--color-base-25": c.field.hex,
    "--color-base-30": c.border.hex,
    "--color-base-35": c.borderStrong.hex,
    "--color-base-40": c.borderFocus.hex,
    "--color-base-50": c.faint.hex,
    "--color-base-60": c.soft.hex,
    "--color-base-70": c.muted.hex,
    "--color-base-100": c.normal.hex,

    "--background-primary": c.editor.hex,
    "--background-primary-alt": c.raised2.hex,
    "--background-secondary": c.sidebar.hex,
    "--background-secondary-alt": c.raised1.hex,
    "--background-modifier-border": c.border.hex,
    "--background-modifier-border-hover": c.borderStrong.hex,
    "--background-modifier-border-focus": c.borderFocus.hex,
    "--background-modifier-form-field": c.field.hex,
    "--divider-color": c.borderSubtle.hex,
    "--titlebar-border-color": c.borderSubtle.hex,

    "--text-normal": c.normal.hex,
    "--text-muted": c.muted.hex,
    "--text-faint": c.faint.hex,
    "--bh-heading": c.heading.hex,
    "--text-on-accent": c.onAccent.hex,
    "--text-on-accent-inverted": c.onAccent.hex,

    // Accent. The OKLCH-derived hexes are set directly; --accent-h/s/l are
    // also set to the same color so anything Obsidian derives via hsl()
    // matches. Consequence: Obsidian's accent color picker has no effect.
    "--accent-h": hslTriple(c.accent.hex).h,
    "--accent-s": hslTriple(c.accent.hex).s,
    "--accent-l": hslTriple(c.accent.hex).l,
    "--color-accent": c.accent.hex,
    "--color-accent-1": c.accent1.hex,
    "--color-accent-2": c.accent2.hex,
    "--interactive-accent": c.accent.hex,
    "--interactive-accent-hover": c.accent1.hex,
    "--text-accent": c.accent.hex,
    "--text-accent-hover": c.accent1.hex,
    "--caret-color": c.accent.hex,
    "--text-selection": mix(c.accent.hex, 26),
    "--bh-secondary": c.secondary.hex,
    "--bh-link-underline": mix(c.accent.hex, 40),
    "--bh-marker": c.accent.hex,

    "--text-highlight-bg": mix(c.secondary.hex, 24),
    "--tag-color": c.secondary.hex,
    "--tag-color-hover": c.secondary.hex,
    "--tag-background": mix(c.secondary.hex, 13),
    "--tag-background-hover": mix(c.secondary.hex, 22),
    "--blockquote-border-color": mix(c.secondary.hex, 55),
    "--blockquote-color": c.muted.hex,
    "--list-marker-color": c.faint.hex,
    "--checklist-done-color": c.faint.hex,
    "--link-unresolved-decoration-color": mix(c.accent.hex, 45),

    "--code-background": c.code.hex,
    "--code-border-color": c.borderSubtle.hex,
    "--code-normal": c.normal.hex,
    "--code-comment": c.faint.hex,
    "--code-punctuation": c.muted.hex,
    "--code-operator": c.muted.hex,
    "--code-keyword": c.secondary.hex,
    "--code-function": c.accent.hex,
    "--code-string": c.green.hex,
    "--code-value": c.orange.hex,
    "--code-property": c.cyan.hex,
    "--code-tag": c.pink.hex,
    "--code-important": c.orange.hex,
  };
  // Named colors (+ legacy RGB triples) drive callouts, graph, plugins, etc.
  for (const name of Object.keys(EXTENDED)) {
    v[`--color-${name}`] = c[name].hex;
    v[`--color-${name}-rgb`] = c[name].rgb;
  }
  return { vars: v, colors: c };
}
