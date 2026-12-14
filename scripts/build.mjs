#!/usr/bin/env node
// Build theme.css from blue-hour.config.json + src/theme.css + fonts/.
//
//   node scripts/build.mjs            build once
//   node scripts/build.mjs --watch    rebuild on changes to config, src/, scripts/, fonts/
//
// Output: ./theme.css (the distributable theme) and a copy, with manifest.json,
// in test-vault/.obsidian/themes/Blue Hour/.
import { readFile, writeFile, mkdir, copyFile, readdir } from "node:fs/promises";
import { watch, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "..");
const r = (...p) => join(root, ...p);
const THEME_NAME = "Blue Hour";
const vaultThemeDir = r("test-vault", ".obsidian", "themes", THEME_NAME);

const slug = (family) => family.toLowerCase().replace(/\s+/g, "-");
const decls = (vars, indent = "  ") =>
  Object.entries(vars).map(([k, v]) => `${indent}${k}: ${v};`).join("\n");

async function fontFaces(families) {
  const out = [];
  let bytes = 0;
  for (const family of [...new Set(families)]) {
    const dir = r("fonts", slug(family));
    if (!existsSync(join(dir, "faces.json")))
      throw new Error(`No fonts/${slug(family)}/faces.json. Fetch it first, e.g.\n  node scripts/fetch-google-font.mjs "${family}" "wght@400..700"`);
    const { faces } = JSON.parse(await readFile(join(dir, "faces.json"), "utf8"));
    for (const f of faces) {
      const buf = await readFile(join(dir, f.file));
      bytes += buf.length;
      out.push(
        `@font-face {\n  font-family: "${f.family}";\n  font-style: ${f.style};\n  font-weight: ${f.weight};\n  font-display: swap;\n` +
        (f.unicodeRange ? `  unicode-range: ${f.unicodeRange};\n` : "") +
        `  src: url(data:font/woff2;base64,${buf.toString("base64")}) format("woff2");\n}`
      );
    }
  }
  return { css: out.join("\n"), bytes };
}

// theme.css is distributed on its own, so it has to carry every license notice:
// the theme's MIT text, each embedded font's copyright lines, and the OFL.
async function licenseNotices(families) {
  const read = async (...p) => (await readFile(r(...p), "utf8")).replace(/\r\n/g, "\n").trim();
  const copyrights = [];
  let ofl;
  for (const family of [...new Set(families)]) {
    const text = await read("fonts", slug(family), "OFL.txt");
    const start = text.search(/^-{5,}\nSIL OPEN FONT LICENSE/m);
    if (start < 0) throw new Error(`fonts/${slug(family)}/OFL.txt has no license body`);
    copyrights.push(`${family}\n${text.slice(0, start).match(/^Copyright.*$/gm).join("\n")}`);
    ofl ??= text.slice(start);
  }
  return `/*!
Theme

${await read("LICENSE")}

Embedded fonts, trimmed to Latin subsets, are not covered by the MIT License.
They are licensed under the SIL Open Font License, Version 1.1.

${copyrights.join("\n\n")}

${ofl}
*/`;
}

async function build() {
  // Re-import tokens on every build so --watch picks up edits to it.
  const tokens = await import(pathToFileURL(r("scripts", "tokens.mjs")).href + `?t=${Date.now()}`);
  const cfg = JSON.parse(await readFile(r("blue-hour.config.json"), "utf8"));
  const manifest = JSON.parse(await readFile(r("manifest.json"), "utf8"));
  const src = await readFile(r("src", "theme.css"), "utf8");

  const fonts = await fontFaces(Object.values(cfg.fonts).filter(Boolean));
  const notices = await licenseNotices(Object.values(cfg.fonts).filter(Boolean));
  const { vars: colorVars, colors: c } = tokens.colorVars(cfg);
  const typeVars = tokens.typographyVars(cfg);

  const css = `/* ==========================================================================
   ${THEME_NAME} v${manifest.version}, a calm, medium-contrast dark theme in blues and violets.
   GENERATED FILE: edit blue-hour.config.json or src/theme.css, then run
   \`node scripts/build.mjs\`. See DESIGN.md.

   Config: ${JSON.stringify(cfg)}

   Licenses: theme MIT, embedded fonts SIL OFL 1.1. Full notices below.
   ========================================================================== */

${notices}

/* ---------- Fonts ---------- */
${fonts.css}

/* ---------- Typography & sizing (all modes) ---------- */
body {
${decls(typeVars)}
}

/* ---------- Color (dark mode) ---------- */
body.theme-dark {
${decls(colorVars)}
}

/* ---------- Settings (Style Settings plugin) ---------- */
${tokens.settingsCss(cfg)}

${src}
${tokens.highlightVariationCss()}
${tokens.highlightJoinCss()}
`;

  await writeFile(r("theme.css"), css);
  await mkdir(vaultThemeDir, { recursive: true });
  await copyFile(r("theme.css"), join(vaultThemeDir, "theme.css"));
  await copyFile(r("manifest.json"), join(vaultThemeDir, "manifest.json"));

  const ratio = (k) => tokens.contrast(c[k], c.editor).toFixed(2);
  console.log(
    `[${new Date().toLocaleTimeString()}] theme.css ${(css.length / 1024).toFixed(0)} KB ` +
    `(fonts ${(fonts.bytes / 1024).toFixed(0)} KB raw) · editor ${c.editor.hex} · ` +
    `contrast body ${ratio("normal")} muted ${ratio("muted")} faint ${ratio("faint")} accent ${ratio("accent")}`
  );
  // Worst case across highlight colors: highlight text and links, and the
  // selection drawn over a highlight (Reading view stacks it on top).
  const hl = tokens.highlights(cfg);
  const fills = Object.entries(hl).filter(([k]) => !k.startsWith("selection")).map(([, v]) => v);
  const worst = (fg, bgs) => Math.min(...bgs.map((b) => tokens.contrast(fg, b))).toFixed(2);
  const selected = fills.map((f) => tokens.blend(hl.selectionColor.hex, tokens.SELECTION.alpha, f.hex));
  console.log(
    `  highlights text ${worst(c.heading, fills)} link ${worst(c.accent, fills)} · ` +
    `selection text ${worst(c.normal, [hl.selection])} · selected highlight text ${worst(c.heading, selected)} link ${worst(c.accent, selected)}`
  );
  const [penText, penLink] = tokens.textureContrast(cfg);
  console.log(`  highlighter texture, second pass over a pool at the wettest ink: text ${penText.toFixed(2)} link ${penLink.toFixed(2)}`);
}

async function safeBuild() {
  try { await build(); } catch (e) { console.error(`Build failed: ${e.message}`); if (!process.argv.includes("--watch")) process.exit(1); }
}

await safeBuild();

if (process.argv.includes("--watch")) {
  let timer;
  const trigger = () => { clearTimeout(timer); timer = setTimeout(safeBuild, 80); };
  for (const p of ["blue-hour.config.json", "manifest.json", "src", "scripts"]) watch(r(p), trigger);
  for (const d of await readdir(r("fonts"))) watch(r("fonts", d), trigger);
  console.log("Watching for changes…");
}
