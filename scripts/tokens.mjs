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

// Highlights and selection. A see-through wash of a light accent lifts the
// dark page so far that text on it loses about half its contrast, so instead
// each highlight targets a dark fill a set lightness step above the page
// (highlightLift, highlightChroma). It's emitted half transparent, with the
// color chosen so the result over the page lands on that target, because
// CodeMirror draws Live Preview's selection behind the text and a solid
// highlight would hide it. The selection is a deep, saturated version of the
// accent for the same reason.
export const HIGHLIGHT_ALPHA = 0.5;
export const SELECTION = { L: 0.45, C: 0.15, alpha: 0.5 };
const HIGHLIGHT_COLORS = ["red", "orange", "yellow", "green", "blue", "purple"];

// Slider ranges offered through the Style Settings plugin. Defaults come from
// blue-hour.config.json. Weight starts at 400, the lightest Instrument Sans has.
const SLIDERS = {
  depth:        { variable: "--bh-depth", title: "Background depth", description: "Shifts every surface darker or lighter. Text stays put.", min: -0.03, max: 0.06, step: 0.005 },
  weight:       { variable: "--bh-weight", title: "Text weight", min: 400, max: 500, step: 10 },
  headingScale: { variable: "--bh-heading-scale", title: "Heading scale", description: "How much bigger headings are than body text.", min: 0.5, max: 1.6, step: 0.05 },
  codeScale:    { variable: "--bh-code-scale", title: "Code size", description: "Relative to body text.", min: 0.74, max: 1, step: 0.01 },
  lineWidth:    { variable: "--bh-line-width", title: "Content width", description: "In multiples of the text size. Applies when Readable line length is on in Editor settings.", min: 30, max: 80, step: 1 },
};
// Shown under their own heading in Style Settings.
const HIGHLIGHT_SLIDERS = {
  highlightLift:   { variable: "--bh-highlight-lift", title: "Highlight lightness", description: "How much lighter than the page. Higher stands out more; lower keeps text easier to read.", min: 0.06, max: 0.2, step: 0.005 },
  highlightChroma: { variable: "--bh-highlight-chroma", title: "Highlight color strength", description: "0 is gray.", min: 0, max: 0.1, step: 0.005 },
  highlightLean:   { variable: "--bh-highlight-lean", title: "Highlight lean", description: "How far the ends of Slanted highlights lean, in multiples of the text size.", min: 0.05, max: 0.4, step: 0.01 },
};
// The hand holding the highlighter: shown right after "Highlighter texture",
// and only felt when it's on. All 0 to 1; 0.5 is the texture as designed.
const PEN_SLIDERS = {
  highlightSteadiness: { variable: "--bh-highlight-steadiness", title: "Hand steadiness", description: "Highlighter texture only. 0 is shaky: edges wobble more, and Bold highlights tilt and drift further off the line. 1 is steady.", min: 0, max: 1, step: 0.05 },
  highlightSpeed:      { variable: "--bh-highlight-speed", title: "Hand speed", description: "Highlighter texture only. 0 is slow: short, jittery wobbles and big ink pools. 1 is fast: long, smooth wobbles, more dry gaps, and Bold strokes run further past the last word.", min: 0, max: 1, step: 0.05 },
  highlightInk:        { variable: "--bh-highlight-ink", title: "Ink", description: "Highlighter texture only. 0 is dry: no pooling or second pass, more gaps. 1 is wet: bigger pools, no gaps, a slightly denser second pass.", min: 0, max: 1, step: 0.05 },
};
const PEN_VARIATION = {
  highlightVariation:  { variable: "--bh-highlight-variation", title: "Variation", description: "Highlighter texture only. How much highlights differ from each other: tilt, overshoot, lean, height, second pass and which stretch of the texture shows. 0 draws every stroke the same.", min: 0, max: 1, step: 0.05 },
};
// Struck-out text and finished tasks, under their own heading. Both fade the
// same way: text toward the faint color (so never below faint's contrast),
// and highlights inside them toward nothing.
const STRIKE_SLIDERS = {
  strikeFade:      { variable: "--bh-strike-fade", title: "Strikethrough fade", description: "How far struck-out text and finished tasks fade toward gray. 0 keeps their color; 1 is the faint text color.", min: 0, max: 1, step: 0.05 },
  strikeThickness: { variable: "--bh-strike-thickness", title: "Strikethrough thickness", description: "In multiples of the text size. 0.04 is about as thin as the font draws it.", min: 0.03, max: 0.15, step: 0.005 },
  strikeHighlight: { variable: "--bh-strike-highlight", title: "Struck highlights", description: "How much of a highlight stays when it's struck out or in a finished task. 0 removes it; 1 leaves it as is.", min: 0, max: 1, step: 0.05 },
};

// Highlight dropdowns. Values resolve on <body>, so referring to body-level
// variables here is safe even where highlights redefine them.
const HIGHLIGHT_TEXT = {
  bright: { "--bh-highlight-text": "var(--bh-heading)" },
  normal: { "--bh-highlight-text": "var(--text-normal)" },
};
const HIGHLIGHT_LINKS = {
  accent: {
    "--bh-highlight-link": "var(--link-color)",
    "--bh-highlight-link-hover": "var(--link-color-hover)",
    "--bh-highlight-link-underline": "var(--bh-link-underline)",
  },
  text: {
    "--bh-highlight-link": "var(--bh-highlight-text)",
    "--bh-highlight-link-hover": "var(--bh-highlight-text)",
    "--bh-highlight-link-underline": "color-mix(in srgb, var(--bh-highlight-text) 55%, transparent)",
  },
};
// slanted: whether the ends lean (by the lean slider); pad: breathing room
// beyond the slant. Padding is offset by a negative margin, so switching
// shapes never reflows text.
const HIGHLIGHT_SHAPES = {
  square:  { "--bh-highlight-radius": "0px", "--bh-highlight-slanted": "0", "--bh-highlight-pad": "0px" },
  rounded: { "--bh-highlight-radius": "4px", "--bh-highlight-slanted": "0", "--bh-highlight-pad": "2px" },
  slanted: { "--bh-highlight-radius": "3px", "--bh-highlight-slanted": "1", "--bh-highlight-pad": "1px" },
};
// Highlighter texture (experimental). Off, subtle or bold. Everything is
// grayscale or reuses the fill, so it works for every highlight color.
// - Edges: what the pen missed along the top and bottom, as "bites" cut out of
//   the band by the mask. Two rough-edged tiles of different widths, so the
//   pattern rarely repeats (bold: a long, smooth wobble plus fibers).
// - Streaks, behind the text: faint uneven ink (subtle) or dry-brush gaps
//   (bold).
// - Ink pools where the pen starts and stops; bold adds a denser second pass.
// - Bold only: the band is taller than the text, sits a little high or low,
//   tilts, and overshoots the words. Masks also cut text, so the wobble and
//   tilt stay in that extra margin.
// Each level sets base amounts; the hand sliders (steadiness, speed, ink,
// variation) scale them in src/theme.css, and are 1x at their defaults. Off
// has no amounts, so the sliders do nothing there.
const svg = (body, w, h) =>
  `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${body}</svg>`
    .replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
const r2 = (v) => +v.toFixed(2);
const round4 = (x) => +x.toFixed(4);
// Catmull-Rom through the points, as cubic Bézier segments.
const smooth = (p) => p.slice(1).map((b, i) => {
  const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b;
  return `C${r2(a[0] + (b[0] - z[0]) / 6)},${r2(a[1] + (b[1] - z[1]) / 6)} ${r2(b[0] - (c[0] - a[0]) / 6)},${r2(b[1] - (c[1] - a[1]) / 6)} ${b[0]},${b[1]}`;
}).join(" ");
// A rough edge `width` px long that wanders `amp` em deep, as two tiles: the
// bite above the top edge and below the bottom one. The edge spans 80% of the
// tile (the spare 20% catches curve overshoot), so a tile `amp * 1.25` em tall
// reproduces the wobble, and scaling that height scales the wobble about the
// band's edge. Both ends sit
// on the middle line, so pieces of one highlight meet without a step.
function roughEdge(width, seed, { amp, step, curved = false }) {
  let x = seed; // small deterministic PRNG, so builds are reproducible
  const rand = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  const n = Math.round(width / step), edge = () => Array.from({ length: n + 1 }, (_, i) =>
    // The ends overshoot the tile by 2 units so its left and right borders
    // aren't anti-aliased (that would draw a faint line at every repeat).
    [i === 0 ? -2 : i === n ? width + 2 : r2((i * width) / n), i === 0 || i === n ? 40 : r2(40 + (rand() - 0.5) * 80)]);
  const bite = (pts, outside) => {
    const [first, last] = [pts[0], pts.at(-1)];
    const line = curved ? `M${first} ${smooth(pts)}` : `M${pts.map((q) => q.join(",")).join(" L")}`;
    return svg(`<path d='${line} L${last[0]},${outside} L${first[0]},${outside} Z' fill='white'/>`, width, 100);
  };
  const top = edge(), bottom = edge();
  return {
    top: bite(top, -5),
    // Mirrored, so the tile's edge sits 20% above its bottom (the band's edge).
    bottom: bite(bottom.map(([px, py]) => [px, 100 - py]), 105),
    width: `${width}px`,
    depth: `${r2(amp * 1.25)}em`,
    amp,
  };
}
const INK = svg(
  "<filter id='s' x='0' y='0' width='100%' height='100%'>" +
  "<feTurbulence type='fractalNoise' baseFrequency='0.004 0.12' numOctaves='1' seed='7' stitchTiles='stitch'/>" +
  "<feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.45 -0.17'/></filter>" +
  "<rect width='100%' height='100%' filter='url(#s)'/>", 400, 40);
const NONE = "linear-gradient(transparent, transparent)";
// Ink density: the second pass and the pools are the fill again at these
// strengths, times the ink slider's factor, which is 0 (dry) to 1 at the
// default to INK_WET (wet). INK_WET is capped so that text where the second
// pass meets a pool keeps 5.5:1 at the default highlight lightness (the build
// prints it).
export const PEN_INK = { pass: 0.75, pool: 0.45, wet: 1.15 };
// Dry-brush gaps (bold): dark tapered streaks behind the text. y and h in % of
// the band's height, len and x as fractions of its length (x: where in the
// free space), t: the gap amount at which the streak starts to show. The
// default amount is the level's `gaps`, scaled by speed (more) and ink (less).
export const PEN_GAPS = [
  { y: 17, h: 3.5, len: 0.55, x: 0.95, t: 0.1 },
  { y: 82, h: 3, len: 0.5, x: 0.3, t: 0.4 },
  { y: 22, h: 3, len: 0.4, x: 0.05, t: 0.75 },
  { y: 88, h: 2.5, len: 0.35, x: 0.7, t: 1.25 },
  { y: 12, h: 2.5, len: 0.3, x: 0.45, t: 1.8 },
];
// Base amounts per level, as [base, spread]: the spread is how far the
// variation slider moves each highlight from the base (at its default).
// Lengths in em; tilt is how much lower the right end is than the left (the
// band rises if negative); pass width in % of the length. `grow` is the extra
// band height, above and below the text.
const PEN_NEUTRAL = {
  on: 0, edges: [], noise: NONE, pool: "0em", gaps: 0, lean: [1, 0], grow: 0,
  tilt: [0, 0], drift: [0, 0], overStart: ["0em", "0em"], overEnd: ["0em", "0em"], pass: ["0%", "0%"],
};
const TEXTURES = {
  off: {},
  subtle: {
    on: 1,
    edges: [roughEdge(159, 11, { amp: 0.05, step: 7 }), roughEdge(178, 29, { amp: 0.05, step: 7 })],
    noise: INK, pool: ".6em", lean: [1, 0.25],
  },
  bold: {
    on: 1,
    edges: [roughEdge(159, 11, { amp: 0.045, step: 5 }), roughEdge(314, 5, { amp: 0.13, step: 19, curved: true })],
    pool: ".9em", gaps: 1, lean: [1.07, 0.25], grow: 0.21,
    tilt: [-0.01, 0.06], drift: [0.015, 0.04], overStart: [".03em", ".03em"], overEnd: [".23em", ".12em"], pass: ["30%", "30%"],
  },
};
const HIGHLIGHT_TEXTURE = Object.fromEntries(Object.entries(TEXTURES).map(([name, level]) => {
  const t = { ...PEN_NEUTRAL, ...level };
  const edge = (i) => {
    const { top, bottom, width, depth } = t.edges[i] ?? { top: NONE, bottom: NONE, width: "1px", depth: "0em" };
    return { top, bottom, width, depth };
  };
  const em = (v) => `${round4(v)}em`;
  // The deepest the cuts (rough edge + tilt) reach at the defaults, and the
  // thinnest margin drift leaves. Beyond these, the band grows to keep the
  // cuts off the text (see the padding in src/theme.css).
  const cut = Math.max(0, ...t.edges.map((e) => e.amp)) + Math.abs(t.tilt[0]) + t.tilt[1];
  return [name, {
    "--bh-pen-on": t.on,
    // Picks the plain or textured mask in src/theme.css (a space toggle:
    // `initial` selects that var()'s fallback, empty selects nothing).
    "--bh-pen-plain": t.on ? "" : "initial",
    "--bh-pen-textured": t.on ? "initial" : "",
    ...Object.fromEntries([0, 1].flatMap((i) => Object.entries(edge(i))
      .map(([k, v]) => [`--bh-pen-edge-${i + 1}-${k}`, v]))),
    "--bh-pen-noise": t.noise,
    "--bh-pen-pool": t.pool,
    "--bh-pen-gaps": t.gaps,
    "--bh-pen-noise-width": t.noise === NONE ? "100%" : "16em",
    "--bh-pen-edge-amp": em(Math.max(0, ...t.edges.map((e) => e.amp))),
    "--bh-pen-grow": em(t.grow),
    "--bh-pen-cut": em(cut),
    "--bh-pen-margin": em(Math.max(0, t.grow / 2 - Math.abs(t.drift[0]) - t.drift[1])),
    ...Object.fromEntries(["lean", "tilt", "drift", "overStart", "overEnd", "pass"].flatMap((k) => {
      const v = k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      const unit = (x) => (typeof x === "number" && ["tilt", "drift"].includes(k) ? em(x) : x);
      return [[`--bh-pen-${v}`, unit(t[k][0])], [`--bh-pen-${v}-vary`, unit(t[k][1])]];
    })),
  }];
}));
// Left-handed strokes lean the other way: the direction of the triangle cut
// from each end (see the mask in src/theme.css).
const HIGHLIGHT_HAND = {
  right: { "--bh-hl-cut-start": "to bottom right", "--bh-hl-cut-end": "to top left" },
  left: { "--bh-hl-cut-start": "to top right", "--bh-hl-cut-end": "to bottom left" },
};

// Per-highlight random numbers, -1 to 1, one per thing that varies. Each is a
// hash of the highlight's position among its siblings (in Live Preview, within
// its line; in Reading view, within its paragraph or list item), the number
// of siblings and its color, so it's stable while you scroll. `sibling-index()`
// and `mod()` are recent (Chrome 138); engines without them get three fixed
// sets by position instead.
const PEN_RANDOM = ["lean", "tilt", "drift", "over-start", "over-end", "pass-side", "pass-width",
  "edge-1", "edge-2", "noise", "gaps", ...PEN_GAPS.map((_, i) => `gap-${i + 1}`)];
const HASH = PEN_RANDOM.map((_, j) => [round4(12.9898 + j * 7.233), round4(0.5 + j * 1.371)]);
const hash = (i, [a, b]) => { const x = Math.sin(i * a + b) * 43758.5453; return round4(2 * (x - Math.floor(x)) - 1); };
export function highlightVariationCss() {
  const LP = ".markdown-source-view.mod-cm6 span:is(.cm-highlight, .cm-formatting-highlight)";
  const rule = (selectors, decls) => `${selectors.join(",\n")} {\n${decls.map((d) => `  ${d};`).join("\n")}\n}`;
  const fixed = (nth, i) => rule(
    nth ? [`.markdown-rendered mark:nth-of-type(${nth})`, `${LP}:nth-child(${nth})`] : [".markdown-rendered mark", LP],
    PEN_RANDOM.map((k, j) => `--bh-pen-r-${k}: ${hash(i, HASH[j])}`));
  return [
    "/* ---------- Highlighter texture: each highlight differs (generated: highlightVariationCss in tokens.mjs) ---------- */",
    rule([".markdown-rendered mark", LP], [
      "--bh-pen-i: calc(sibling-index() + sibling-count() * .713 + var(--bh-pen-hue, 0))",
      ...PEN_RANDOM.map((k, j) => `--bh-pen-r-${k}: calc(2 * mod(sin(var(--bh-pen-i) * ${HASH[j][0]} + ${HASH[j][1]}) * 43758.5453, 1) - 1)`),
    ]),
    ...HIGHLIGHT_COLORS.map((c, i) => rule([`.markdown-rendered mark[data-highlight="${c}"]`, `${LP}.cm-highlight-${c}`],
      [`--bh-pen-hue: ${round4(0.37 * (i + 1))}`])),
    "@supports not (order: sibling-index()) {",
    fixed(null, 1), fixed("3n + 2", 2), fixed("3n", 3),
    "}",
    // Dry-brush gaps: one background layer per streak, listed for src/theme.css.
    rule([".markdown-rendered mark", LP], [
      `--bh-hl-gap-images: ${PEN_GAPS.map((g) =>
        `radial-gradient(closest-side, rgb(0 0 0 / calc(.5 * var(--bh-hl-strength) * clamp(0, (var(--bh-hl-gaps) - ${g.t}) * 3, 1))) 45%, transparent)`).join(", ")}`,
      `--bh-hl-gap-sizes: ${PEN_GAPS.map((g, i) =>
        `calc(${g.len} * (1 + .3 * var(--bh-hl-vary) * var(--bh-pen-r-gap-${i + 1})) * 100%) ${g.h}%`).join(", ")}`,
      `--bh-hl-gap-positions: ${PEN_GAPS.map((g, i) =>
        `calc(clamp(0, ${g.x} + .5 * var(--bh-hl-vary) * var(--bh-pen-r-gap-${i + 1}), 1) * 100%) ${g.y}%`).join(", ")}`,
      `--bh-hl-gap-repeat: ${PEN_GAPS.map(() => "no-repeat").join(", ")}`,
    ]),
  ].join("\n");
}

// Worst text and link contrast where the second pass meets an ink pool, at
// the wettest ink: [text, link] over every highlight color.
export function textureContrast(cfg) {
  const c = palette(cfg), hl = highlights(cfg), page = channels(c.editor.hex);
  let text = Infinity, link = Infinity;
  for (const [name, target] of Object.entries(hl)) {
    if (name.startsWith("selection")) continue;
    // The translucent fill that lands on the target over the page, as in highlightFill.
    const t = channels(target.hex);
    const src = t.map((v, i) => Math.min(1, Math.max(0, (v - (1 - HIGHLIGHT_ALPHA) * page[i]) / HIGHLIGHT_ALPHA)));
    const hex = (rgb) => "#" + rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
    let bg = { hex: target.hex };
    for (const mix of [PEN_INK.pool, PEN_INK.pass]) bg = blend(hex(src), HIGHLIGHT_ALPHA * Math.min(1, mix * PEN_INK.wet), bg.hex);
    text = Math.min(text, contrast(c.heading, bg));
    link = Math.min(link, contrast(c.accent, bg));
  }
  return [text, link];
}

const choice = (set, name, key) => {
  if (!set[name]) throw new Error(`${key} "${name}" isn't in the theme yet (have: ${Object.keys(set).join(", ")})`);
  return set[name];
};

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

// What highlights and the selection look like over the page, as opaque colors
// (plus `selectionColor`, the translucent source). `default` is ==plain==
// highlighting; the rest are Obsidian's colored ones.
export function highlights(cfg) {
  const c = palette(cfg);
  const fill = (h) => color(c.editor.L + cfg.highlightLift, cfg.highlightChroma, h);
  const out = { default: fill(c.secondary.h) };
  for (const name of HIGHLIGHT_COLORS) out[name] = fill(EXTENDED[name]);
  out.selectionColor = color(SELECTION.L, SELECTION.C, c.accent.h);
  out.selection = blend(out.selectionColor.hex, SELECTION.alpha, c.editor.hex);
  return out;
}

// sRGB channels 0..1 <-> hex, and alpha compositing the way browsers do it.
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export function blend(fgHex, alpha, bgHex) {
  const bg = channels(bgHex);
  const rgb = channels(fgHex).map((v, i) => v * alpha + bg[i] * (1 - alpha));
  return { lin: rgb.map(toLinear), hex: "#" + rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("") };
}

/* ------------------------------------------------------------------ */
/* Obsidian variables                                                   */
/* ------------------------------------------------------------------ */
const mix = (hex, pct) => `color-mix(in oklch, ${hex} ${pct}%, transparent)`;
const num = (x) => +x.toFixed(4);

// Mode-independent typography and sizing.
export function typographyVars(cfg) {
  const f = cfg.fonts;
  const hs = cfg.headingSizeAdjust ?? 1;
  const size = (base) => `calc((1 + ${num(base - 1)} * var(--bh-heading-scale)) * ${num(hs)} * 1em)`;
  const stack = (name, fallback) => `"${name}", ${fallback}`;
  // Without headingWeight, weights step down by level (the preview's sans heading defaults).
  const weight = (level) => cfg.headingWeight ?? [680, 660, 640, 620, 620, 650, 600][level];
  return {
    // Adjustable values. Style Settings overrides these.
    ...Object.fromEntries(Object.entries({ ...SLIDERS, ...HIGHLIGHT_SLIDERS, ...PEN_SLIDERS, ...PEN_VARIATION, ...STRIKE_SLIDERS })
      .map(([key, s]) => [s.variable, cfg[key] ?? 0])),
    "--bh-pen-wet": PEN_INK.wet,
    "--bh-pen-pass-mix": `${PEN_INK.pass * 100}%`,
    "--bh-pen-pool-mix": `${PEN_INK.pool * 100}%`,

    "--font-text-theme": stack(f.text, "ui-sans-serif, system-ui, sans-serif"),
    "--font-interface-theme": stack(f.interface ?? f.text, "ui-sans-serif, system-ui, sans-serif"),
    "--font-monospace-theme": stack(f.mono, "ui-monospace, SFMono-Regular, Menlo, monospace"),
    // The Style Settings "Heading font" field overrides --bh-heading-font with any
    // installed font. One that isn't installed falls through to the embedded one;
    // a cleared field makes the stack invalid, so headings inherit the text font.
    ...(f.heading ? {
      "--bh-heading-font": `"${f.heading}"`,
      "--bh-font-heading": `var(--bh-heading-font), ${stack(f.heading, "ui-sans-serif, system-ui, sans-serif")}`,
    } : { "--bh-font-heading": "var(--font-text)" }),
    "--font-weight": "var(--bh-weight)",
    "--bold-modifier": cfg.boldModifier ?? 240,
    "--line-height-normal": cfg.lineHeight ?? 1.6,
    // In body-text ems, but resolved against --font-text-size rather than `em`:
    // Live Preview applies max-width per line, so a plain `em` would make code
    // lines (smaller font) narrower and heading lines wider than the text.
    "--file-line-width": "calc(var(--font-text-size) * var(--bh-line-width))",
    "--heading-spacing": "2em",
    "--code-size": "calc(var(--bh-code-scale) * 1em)",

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
    ...choice(HIGHLIGHT_TEXT, cfg.highlightText, "highlightText"),
    ...choice(HIGHLIGHT_LINKS, cfg.highlightLinks, "highlightLinks"),
    ...choice(HIGHLIGHT_SHAPES, cfg.highlightShape, "highlightShape"),
    ...choice(HIGHLIGHT_TEXTURE, cfg.highlightTexture ?? "off", "highlightTexture"),
    ...choice(HIGHLIGHT_HAND, cfg.highlightHand ?? "right", "highlightHand"),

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
    // Obsidian sets this as the text-decoration shorthand, so it carries the thickness.
    "--checklist-done-decoration": "line-through calc(var(--bh-strike-thickness) * 1em)",
    "--metadata-label-width": "9em",
  };
}

// A surface color that follows the --bh-depth slider. Each channel is a straight
// line in depth: exact at the configured depth, within 1/255 of the true OKLCH
// color across the slider's range. It has to compute to rgb(), because Obsidian
// mobile can't parse oklch() when it colors the status bar.
function surfaceChannels(cfg) {
  const { min, max } = SLIDERS.depth;
  const depth = cfg.depth ?? 0;
  const [lo, mid, hi] = [min, depth, max].map((d) => palette({ ...cfg, depth: d }));
  const channels = (c) => c.rgb.split(", ").map(Number);
  return (name) => {
    const [a, m, b] = [lo, mid, hi].map((set) => channels(set[name]));
    return m.map((v, i) => `calc(${v} + (var(--bh-depth) - ${depth}) * ${num((b[i] - a[i]) / (max - min))})`);
  };
}
function surfaces(cfg) {
  const ch = surfaceChannels(cfg);
  return (name) => `rgb(${ch(name).join(" ")})`;
}

// A highlight fill computed in CSS, so the lightness and color-strength
// sliders apply live: the target OKLCH color, then the translucent color that
// lands on it over the page (relative color syntax; see the @supports fallback
// in src/theme.css).
function highlightFill(hue) {
  const a = HIGHLIGHT_ALPHA;
  const target = `oklch(calc(var(--bh-page-l) + var(--bh-highlight-lift)) var(--bh-highlight-chroma) ${hue})`;
  const ch = (k) => `calc((${k} - ${num(1 - a)} * var(--bh-page-${k})) / ${a})`;
  return `rgb(from ${target} ${ch("r")} ${ch("g")} ${ch("b")} / ${a})`;
}

// Heading marker styles. offset = distance of the H6 bar from the text;
// step = extra distance per level above H6 (0 = all bars in one column).
const MARKERS = {
  none:  { "--bh-marker-display": "none", "--bh-marker-offset": "14px", "--bh-marker-step": "0px" },
  ramp:  { "--bh-marker-display": "block", "--bh-marker-offset": "14px", "--bh-marker-step": "0px" },
  steps: { "--bh-marker-display": "block", "--bh-marker-offset": "14px", "--bh-marker-step": "9px" },
};
function markerVars(style = "ramp") {
  if (!MARKERS[style]) throw new Error(`Marker style "${style}" isn't in the theme yet (have: ${Object.keys(MARKERS).join(", ")})`);
  return MARKERS[style];
}

// Dark-mode colors.
export function colorVars(cfg) {
  const c = palette(cfg);
  const hl = highlights(cfg);
  const s = surfaces(cfg);
  const page = surfaceChannels(cfg)("editor");
  const v = {
    // Obsidian's neutral ramp. Most UI surfaces derive from these, so
    // re-tinting the ramp re-tints everything we don't style by hand.
    "--color-base-00": s("editor"),
    "--color-base-05": s("raised1"),
    "--color-base-10": s("raised2"),
    "--color-base-20": s("raised3"),
    "--color-base-25": s("field"),
    "--color-base-30": s("border"),
    "--color-base-35": s("borderStrong"),
    "--color-base-40": s("borderFocus"),
    "--color-base-50": c.faint.hex,
    "--color-base-60": c.soft.hex,
    "--color-base-70": c.muted.hex,
    "--color-base-100": c.normal.hex,

    "--background-primary": s("editor"),
    "--background-primary-alt": s("raised2"),
    "--background-secondary": s("sidebar"),
    "--background-secondary-alt": s("raised1"),
    "--background-modifier-border": s("border"),
    "--background-modifier-border-hover": s("borderStrong"),
    "--background-modifier-border-focus": s("borderFocus"),
    "--background-modifier-form-field": s("field"),
    "--divider-color": s("borderSubtle"),
    "--titlebar-border-color": s("borderSubtle"),

    "--text-normal": c.normal.hex,
    "--text-muted": c.muted.hex,
    "--text-faint": c.faint.hex,
    "--bh-heading": c.heading.hex,
    "--text-on-accent": s("onAccent"),
    "--text-on-accent-inverted": s("onAccent"),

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
    "--text-selection": mix(hl.selectionColor.hex, SELECTION.alpha * 100),
    "--bh-secondary": c.secondary.hex,
    "--bh-link-underline": mix(c.accent.hex, 40),
    "--bh-marker": c.accent.hex,

    // Highlights (see highlightFill). The page lightness and channels follow
    // the depth slider.
    "--bh-page-l": `calc(${PALETTES[cfg.palette].bg} + var(--bh-depth))`,
    "--bh-page-r": page[0],
    "--bh-page-g": page[1],
    "--bh-page-b": page[2],
    "--bh-highlight-hue": num(c.secondary.h),
    "--text-highlight-bg": highlightFill("var(--bh-highlight-hue)"),
    ...Object.fromEntries(HIGHLIGHT_COLORS.map((name) => [`--highlight-background-${name}`, highlightFill(EXTENDED[name])])),
    "--tag-color": c.secondary.hex,
    "--tag-color-hover": c.secondary.hex,
    "--tag-background": mix(c.secondary.hex, 13),
    "--tag-background-hover": mix(c.secondary.hex, 22),
    "--blockquote-border-color": mix(c.secondary.hex, 55),
    "--blockquote-color": c.muted.hex,
    "--list-marker-color": c.faint.hex,
    "--checklist-done-color": "color-mix(in oklab, var(--text-normal), var(--text-faint) calc(var(--bh-strike-fade) * 100%))",
    "--link-unresolved-decoration-color": mix(c.accent.hex, 45),

    "--code-background": s("code"),
    "--code-border-color": s("borderSubtle"),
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

/* ------------------------------------------------------------------ */
/* Style Settings plugin: dropdowns add a class to <body>, sliders set  */
/* a variable. Without the plugin none of this applies.                 */
/* ------------------------------------------------------------------ */
const title = (word) => word[0].toUpperCase() + word.slice(1);

function settingsPanel(cfg) {
  const dropdown = (key, label, choices, current, description) => [
    `  - id: bh-${key}`,
    `    title: ${label}`,
    ...(description ? [`    description: ${JSON.stringify(description)}`] : []),
    `    type: class-select`,
    `    allowEmpty: false`,
    `    default: bh-${key}-${current}`,
    `    options:`,
    ...Object.keys(choices).flatMap((c) => [`      - label: ${title(c)}`, `        value: bh-${key}-${c}`]),
  ];
  const slider = ([key, s]) => {
    const value = cfg[key] ?? 0;
    if (value < s.min || value > s.max) throw new Error(`${key} ${value} is outside the slider range ${s.min} to ${s.max}`);
    return [
      `  - id: ${s.variable.slice(2)}`,
      `    title: ${s.title}`,
      ...(s.description ? [`    description: ${JSON.stringify(s.description)}`] : []),
      `    type: variable-number-slider`,
      `    default: ${value}`,
      `    min: ${s.min}`,
      `    max: ${s.max}`,
      `    step: ${s.step}`,
    ];
  };
  return [
    "/* @settings",
    "name: Blue Hour",
    "id: blue-hour",
    "settings:",
    ...dropdown("palette", "Palette", PALETTES, cfg.palette),
    ...dropdown("contrast", "Contrast", CONTRASTS, cfg.contrast),
    ...dropdown("markers", "Heading markers", MARKERS, cfg.markers ?? "ramp"),
    ...(cfg.fonts.heading ? [
      `  - id: bh-heading-font`,
      `    title: Heading font`,
      `    description: ${JSON.stringify("Any font installed on this device, by name. Leave blank to use the text font. Obsidian's Appearance settings cover the text, interface and monospace fonts.")}`,
      `    type: variable-text`,
      `    quotes: true`,
      `    default: ${cfg.fonts.heading}`,
    ] : []),
    ...Object.entries(SLIDERS).flatMap(slider),
    `  - id: bh-highlights`,
    `    title: Highlights`,
    `    type: heading`,
    `    level: 2`,
    `    collapsed: false`,
    ...dropdown("highlight-text", "Text in highlights", HIGHLIGHT_TEXT, cfg.highlightText),
    ...dropdown("highlight-links", "Links in highlights", HIGHLIGHT_LINKS, cfg.highlightLinks),
    ...dropdown("highlight-shape", "Highlight shape", HIGHLIGHT_SHAPES, cfg.highlightShape),
    ...dropdown("highlight-texture", "Highlighter texture", HIGHLIGHT_TEXTURE, cfg.highlightTexture ?? "off"),
    ...Object.entries(PEN_SLIDERS).flatMap(slider),
    ...dropdown("highlight-hand", "Handedness", HIGHLIGHT_HAND, cfg.highlightHand ?? "right",
      "Which way the ends of Slanted highlights lean. Right leans them like a forward slash; Left mirrors them."),
    ...Object.entries(PEN_VARIATION).flatMap(slider),
    ...Object.entries(HIGHLIGHT_SLIDERS).flatMap(slider),
    `  - id: bh-strikethrough`,
    `    title: Strikethrough and finished tasks`,
    `    type: heading`,
    `    level: 2`,
    `    collapsed: false`,
    ...Object.entries(STRIKE_SLIDERS).flatMap(slider),
    "*/",
  ].join("\n");
}

// Live Preview renders one highlight as several spans, split wherever the
// formatting inside changes, and only the outer ends of that run should get a
// shape. Each piece of hidden markup (==, **, [[, ](url)) leaves a group of
// three elements between spans: buffer image, empty non-editable span, buffer
// image. One or two groups between two highlight spans of the same color are
// treated as one highlight. Separate highlights always have at least two groups
// (closing and opening ==), and CSS can't see the plain text between them, so
// two same-color highlights with only plain text between get square facing
// ends; that beats the alternative, overlapping ends inside one highlight.
// Visible markers (the cursor is in the highlight) sit directly next to the
// text spans, and a closing marker next to an opening one means two highlights.
export function highlightJoinCss() {
  const P = ".markdown-source-view.mod-cm6 ";
  const H = "span:is(.cm-highlight, .cm-formatting-highlight)";
  const T = 'img.cm-widgetBuffer + [contenteditable="false"] + img.cm-widgetBuffer';
  const notMarker = ":not(.cm-formatting-highlight)";
  const colors = [':not([class*="cm-highlight-"])', ...HIGHLIGHT_COLORS.map((c) => `.cm-highlight-${c}`)];
  const gaps = [T, `${T} + ${T}`];
  const start = [`${P}${H} + ${H}${notMarker}`, `${P}${H}${notMarker} + ${H}`];
  const end = [`${P}${H}:has(+ ${H}${notMarker})`, `${P}${H}${notMarker}:has(+ ${H})`];
  for (const k of colors) for (const gap of gaps) {
    const piece = `${H}${k}${notMarker}`;
    start.push(`${P}${piece} + ${gap} + ${piece}`);
    end.push(`${P}${piece}:has(+ ${gap} + ${piece})`);
  }
  // Only the run's outer ends get a shape. Pieces share their height and
  // don't tilt, so joins don't step, and the texture tiles start (or end)
  // exactly at the join, where rough edges sit on their middle line.
  const decls = (side, anchor) => [
    `--bh-hl-${side}: 0px`, `--bh-hl-radius-${side}: 0px`, `--bh-hl-pad-${side}: 0px`, `--bh-hl-pool-${side}: 0px`,
    "--bh-hl-tilt: 0em", "--bh-hl-drift: var(--bh-hl-run-drift)",
    `--bh-hl-anchor: ${anchor}`, "--bh-hl-window: 0", `--bh-hl-joined-${side}: 1`,
  ].map((d) => `  ${d};`).join("\n");
  return [
    `/* ---------- Highlight runs in Live Preview (generated: highlightJoinCss in tokens.mjs) ---------- */`,
    `${start.join(",\n")} {\n${decls("start", "0%")}\n}`,
    `${end.join(",\n")} {\n${decls("end", "100%")}\n}`,
  ].join("\n");
}

// The settings panel declaration plus the CSS behind each dropdown choice.
export function settingsCss(cfg) {
  const block = (selector, vars) =>
    `${selector} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`;
  const palettes = Object.keys(PALETTES), contrasts = Object.keys(CONTRASTS);
  const sets = palettes.map((p) => contrasts.map((k) => colorVars({ ...cfg, palette: p, contrast: k }).vars));
  // Split by what changes each variable, so nothing is repeated needlessly.
  const keys = Object.keys(sets[0][0]);
  const byContrast = keys.filter((key) => sets.some((row) => row.some((v) => v[key] !== row[0][key])));
  const byPalette = keys.filter((key) => !byContrast.includes(key) && sets.some((row) => row[0][key] !== sets[0][0][key]));
  const pick = (vars, names) => Object.fromEntries(names.map((key) => [key, vars[key]]));
  return [
    settingsPanel(cfg),
    ...palettes.map((p, i) => block(`body.theme-dark.bh-palette-${p}`, pick(sets[i][0], byPalette))),
    ...palettes.flatMap((p, i) => contrasts.map((k, j) =>
      block(`body.theme-dark.bh-palette-${p}.bh-contrast-${k}`, pick(sets[i][j], byContrast)))),
    ...Object.entries(MARKERS).map(([name, vars]) => block(`body.bh-markers-${name}`, vars)),
    ...Object.entries(HIGHLIGHT_TEXT).map(([name, vars]) => block(`body.bh-highlight-text-${name}`, vars)),
    ...Object.entries(HIGHLIGHT_LINKS).map(([name, vars]) => block(`body.bh-highlight-links-${name}`, vars)),
    ...Object.entries(HIGHLIGHT_SHAPES).map(([name, vars]) => block(`body.bh-highlight-shape-${name}`, vars)),
    ...Object.entries(HIGHLIGHT_TEXTURE).map(([name, vars]) => block(`body.bh-highlight-texture-${name}`, vars)),
    ...Object.entries(HIGHLIGHT_HAND).map(([name, vars]) => block(`body.bh-highlight-hand-${name}`, vars)),
  ].join("\n\n");
}
