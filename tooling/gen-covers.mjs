#!/usr/bin/env node
// gen-covers: the 54 page covers of `cover-art` (packages/ui/registry/ui/cover-art*), into what the
// phone draws. The web draws each one from code; the phone gets the same drawing written out once.
//
//   writePhoneCovers(dist)        from the tokens build: dist/covers/<name>.svg (or .jpg), the one
//                                 grain tile dist/covers/grain.png, and dist/covers.g.dart
//   node tooling/gen-covers.mjs --phone <dist>
//
// `flutter_svg` runs no SVG filter. Two of them stand in the catalogue:
// - the paper grain over some drawings: left out of the drawing and painted by the phone over it from
//   one tile of the same noise (fractalNoise 1.1, 2 octaves, the same colour matrix), in overlay, at
//   the drawing's own `grain` opacity, which the catalogue carries;
// - the blur of the glows (aurora, peach, sky, ember): those four are written as pictures, 1360 by
//   400 (JPEG), which is sharp enough for something that is soft all over.
//
// Only what the repository already has: tsup bundles the catalogue, Playwright's Chromium draws the
// glows and the grain tile, as a browser draws them on the web.
//
// Both outputs list exactly the names of the catalogue; a missing or extra drawing fails.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(import.meta.dirname, "..");
const UI = join(ROOT, "packages/ui/registry/ui");

/** The catalogue and its writer, bundled from the registry's TypeScript with its `@/` paths. */
async function catalogue() {
  const { build } = await import("tsup");
  const outDir = join(tmpdir(), `vs-cover-art-${process.pid}`);
  await build({
    entry: { "cover-art": join(UI, "cover-art.ts") },
    format: ["esm"],
    platform: "node",
    outDir,
    outExtension: () => ({ js: ".mjs" }),
    bundle: true,
    // One file: the catalogue's lazy parts are inlined, not left as chunks beside it.
    splitting: false,
    dts: false,
    sourcemap: false,
    silent: true,
    config: false,
    esbuildOptions(options) {
      options.alias = { "@/components/ui": UI };
    },
  });
  try {
    return await import(pathToFileURL(join(outDir, "cover-art.mjs")).href);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

/** Draws an SVG in Chromium at `scale`, as a browser does on the web: PNG (with alpha) or JPEG. */
async function drawer() {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  return {
    async draw(svg, width, height, scale, type, quality) {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: scale,
      });
      await page.setContent(
        `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg}`,
      );
      const shot = await page.screenshot({
        type,
        ...(type === "jpeg" ? { quality } : { omitBackground: true }),
        clip: { x: 0, y: 0, width, height },
      });
      await page.close();
      return shot;
    },
    close: () => browser.close(),
  };
}

/** The grain filter and the sheet it lies on, as `kit.write` adds them for a drawing. */
const grainOf = (name) =>
  new RegExp(
    `<filter id="${name}-grain"[^]*?</filter>|<rect width="680" height="200" filter="url\\(#${name}-grain\\)"[^>]*/>`,
    "g",
  );

/** The noise of the grain, one tile of 200 by 200 that repeats without a seam. */
const GRAIN_TILE = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.5"/></filter><rect width="200" height="200" filter="url(#grain)"/></svg>`;

/** Paint attributes that may hold a colour, and the opacity attribute each one pairs with. */
const PAINT = {
  fill: "fill-opacity",
  stroke: "stroke-opacity",
  "stop-color": "stop-opacity",
  "flood-color": "flood-opacity",
};

/** What `flutter_svg` reads in a paint attribute; anything else it draws wrongly without a word. */
const READABLE =
  /^(#[0-9a-f]{3}|#[0-9a-f]{6}|none|currentColor|url\(#[\w-]+\))$/i;

const hex2 = (n) =>
  Math.round(Math.max(0, Math.min(255, n)))
    .toString(16)
    .padStart(2, "0");

/**
 * CSS colour functions (`rgb(255 214 120/0)`, `rgba(…)`, `#rrggbbaa`) as `#rrggbb` plus the paired
 * opacity attribute, which `flutter_svg` reads; then every paint attribute must be one it reads.
 */
export function phoneReadable(name, svg) {
  const out = svg.replace(/<[a-zA-Z][^>]*>/g, (tag) => {
    let alpha = {};
    let t = tag.replace(
      /\s(fill|stroke|stop-color|flood-color)="([^"]*)"/g,
      (all, attr, value) => {
        const v = value.trim();
        const fn = v.match(
          /^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/i,
        );
        const long = v.match(/^#([0-9a-f]{6})([0-9a-f]{2})$/i);
        if (fn) {
          const c = (x) =>
            x.endsWith("%") ? (parseFloat(x) * 255) / 100 : parseFloat(x);
          const a =
            fn[4] === undefined
              ? 1
              : fn[4].endsWith("%")
                ? parseFloat(fn[4]) / 100
                : parseFloat(fn[4]);
          if (a !== 1) alpha[attr] = a;
          return ` ${attr}="#${hex2(c(fn[1]))}${hex2(c(fn[2]))}${hex2(c(fn[3]))}"`;
        }
        if (long) {
          const a = parseInt(long[2], 16) / 255;
          if (a !== 1) alpha[attr] = +a.toFixed(3);
          return ` ${attr}="#${long[1]}"`;
        }
        return all;
      },
    );
    for (const [attr, a] of Object.entries(alpha)) {
      const pair = PAINT[attr];
      const had = t.match(new RegExp(`\\s${pair}="([\\d.]+)"`));
      t = had
        ? t.replace(
            had[0],
            ` ${pair}="${+(parseFloat(had[1]) * a).toFixed(3)}"`,
          )
        : t.replace(/(\/?>)$/, ` ${pair}="${a}"$1`);
    }
    return t;
  });
  for (const m of out.matchAll(
    /\s(fill|stroke|stop-color|flood-color)="([^"]*)"/g,
  )) {
    if (!READABLE.test(m[2].trim()))
      throw new Error(
        `gen-covers: ${name}: ${m[1]}="${m[2]}" is a notation the phone can't read`,
      );
  }
  for (const m of out.matchAll(/style="([^"]*)"/g)) {
    const rest = m[1].replace(/mix-blend-mode:\s*[\w-]+;?/g, "").trim();
    if (rest)
      throw new Error(
        `gen-covers: ${name}: style="${m[1]}" is more than the phone reads`,
      );
  }
  return out;
}

const colour = (hex) => `0xFF${hex.replace("#", "").toUpperCase()}`;
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());

export async function writePhoneCovers(dist) {
  const { COVER_DRAWINGS, COVER_GROUPS, coverArtSvg } = await catalogue();
  const chrome = await drawer();
  const dir = join(dist, "covers");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const rows = [];
  for (const drawing of COVER_DRAWINGS) {
    const { name } = drawing;
    const full = await coverArtSvg(name);
    const svg = phoneReadable(name, full.replace(grainOf(name), ""));
    const raster = /filter="url\(#/.test(svg);
    if (raster) {
      writeFileSync(
        join(dir, `${name}.jpg`),
        await chrome.draw(svg, 680, 200, 2, "jpeg", 86),
      );
    } else {
      writeFileSync(join(dir, `${name}.svg`), `${svg}\n`);
    }
    const grain = Number(
      full.match(/filter="url\(#[^)]*-grain\)" opacity="([\d.]+)"/)?.[1] ?? 0,
    );
    rows.push({ ...drawing, raster, grain });
  }
  writeFileSync(
    join(dir, "grain.png"),
    await chrome.draw(GRAIN_TILE, 200, 200, 1, "png"),
  );
  await chrome.close();

  const dart = `// GENERATED by tooling/gen-covers.mjs. Do not hand-edit.
// The page covers: 54 drawings of our own in nine groups (the web's \`cover-art\`), each written out
// once as assets/covers/<name>.svg, or .jpg for the four whose blur flutter_svg can't run. They keep
// their colours in light and dark, like a photograph. The paper grain over some of them is painted
// by the app from assets/covers/grain.png, in overlay at [CoverDrawing.grain].

/// The groups of the catalogue, in the order a picker shows them.
enum CoverGroup {
${COVER_GROUPS.map((g) => `  ${camel(g.id)}('${g.id}', '${g.label}')`).join(",\n")};

  const CoverGroup(this.id, this.label);
  final String id;
  final String label;
}

/// Whether a picture is light or dark where words, or the phone's clock, stand over its top.
enum CoverTone { light, dark }

/// One drawing of the catalogue (the web's \`CoverDrawingInfo\`).
enum CoverDrawing {
${rows
  .map(
    (d) =>
      `  ${camel(d.name)}('${d.name}', '${d.label.replace(/'/g, "\\'")}', CoverGroup.${camel(d.group)}, CoverTone.${d.tone}, ${colour(d.ground)}, ${d.strip ?? 50}, ${d.grain}, ${d.raster})`,
  )
  .join(",\n")};

  const CoverDrawing(this.id, this.label, this.group, this.tone, this.ground, this.strip, this.grain, this.raster);

  /// The name the server stores.
  final String id;

  /// What it shows, in words: a picker's accessible name.
  final String label;
  final CoverGroup group;
  final CoverTone tone;

  /// Its mean colour (ARGB), which stands in for it until it is drawn.
  final int ground;

  /// How far down a low strip is cut, in percent; every taller shape shows the middle.
  final double strip;

  /// The paper grain's opacity over it; 0 for none.
  final double grain;

  /// Written as a picture (\`.jpg\`), not as an SVG.
  final bool raster;

  String get asset => 'assets/covers/$id.\${raster ? 'jpg' : 'svg'}';

  /// The drawing of a stored name, or null when it is none of ours: such a name draws no cover.
  static CoverDrawing? byName(String? name) {
    if (name == null) return null;
    for (final d in values) {
      if (d.id == name) return d;
    }
    return null;
  }
}

/// The grain tile: 200 by 200 units of the drawing, one pixel each.
const String coverGrainAsset = 'assets/covers/grain.png';
`;
  writeFileSync(join(dist, "covers.g.dart"), dart);
  if (rows.length !== 54)
    throw new Error(`gen-covers: ${rows.length} drawings, not 54`);
  return rows.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv.indexOf("--phone");
  const n = await writePhoneCovers(
    out > 0 ? process.argv[out + 1] : "packages/design-tokens/dist",
  );
  console.log(`gen-covers: ${n} phone covers`);
}
