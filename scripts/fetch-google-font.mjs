#!/usr/bin/env node
// Download a Google Font's Latin + Latin Extended woff2 files into fonts/<slug>/
// and write fonts/<slug>/faces.json for the build to embed.
//
//   node scripts/fetch-google-font.mjs "IBM Plex Sans" "ital,wght@0,100..700;1,100..700"
//   node scripts/fetch-google-font.mjs "IBM Plex Serif" "wght@600"
//
// Google already splits fonts by script, so keeping only the latin subsets is
// the cheapest way to stay small without running a subsetter.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [family, axes] = process.argv.slice(2);
if (!family) {
  console.error('usage: fetch-google-font.mjs "<Family>" "[axis spec]"');
  process.exit(1);
}
const KEEP = new Set(["latin", "latin-ext"]);
const slug = family.toLowerCase().replace(/\s+/g, "-");
const dir = join(import.meta.dirname, "..", "fonts", slug);
const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}${axes ? ":" + axes : ""}&display=swap`;

// A modern Chrome UA makes Google serve woff2 (and variable fonts where available).
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const res = await fetch(url, { headers: { "User-Agent": UA } });
if (!res.ok) throw new Error(`${res.status} for ${url}`);
const css = await res.text();

const faces = [];
for (const m of css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*{([^}]*)}/g)) {
  const [, subset, body] = m;
  if (!KEEP.has(subset)) continue;
  const get = (prop) => body.match(new RegExp(`${prop}:\\s*([^;]+);`))?.[1].trim();
  const src = get("src").match(/url\((.+?)\)/)[1];
  const face = {
    family, subset,
    style: get("font-style"),
    weight: get("font-weight"),
    unicodeRange: get("unicode-range"),
  };
  face.file = `${slug}-${face.style}-${face.weight.replace(/\s+/g, "_")}-${subset}.woff2`;
  faces.push({ face, src });
}
if (!faces.length) throw new Error("No latin faces found; check the family name and axis spec.");

await mkdir(dir, { recursive: true });
for (const { face, src } of faces) {
  const buf = Buffer.from(await (await fetch(src)).arrayBuffer());
  await writeFile(join(dir, face.file), buf);
  console.log(`  ${face.file}  ${(buf.length / 1024).toFixed(1)} KB`);
}
await writeFile(join(dir, "faces.json"), JSON.stringify({ source: url, faces: faces.map((f) => f.face) }, null, 2) + "\n");
console.log(`Wrote ${faces.length} faces to fonts/${slug}/ (SIL OFL fonts: keep the license with them).`);
