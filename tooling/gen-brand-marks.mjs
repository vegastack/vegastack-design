#!/usr/bin/env node
// gen-brand-marks (ICO-11, P71): the bundled brand marks, from the providers' own files in
// `packages/ui/registry/brand-marks/<brand>.svg` (`<brand>.dark.svg` where the light one would vanish
// on a dark surface), into what web and phone draw. Each source's first comment is its provenance.
//
//   node tooling/gen-brand-marks.mjs     web: packages/ui/registry/ui/brand-marks/<brand>.tsx, one module
//                                        per mark, so a page loads only the marks it draws, and the
//                                        loader list in brand-logo.tsx is checked against them
//   writePhoneBrandMarks(dist)           phone (from the tokens build): dist/brands/<brand>.svg, the
//                                        PNG marks' dist/brands/<brand>.png and dist/brand_marks.g.dart
//   node tooling/gen-brand-marks.mjs --pin   after reviewing a new PNG: record which drawing it shows
//
// A mark is drawn as an image (a `data:` URL), never as inline SVG: its gradients, masks and clip
// paths are named by id, and two copies on one page would share the first one's.
//
// The account marks in PNG_MARKS are drawn from a transparent PNG, `<brand>.png`, rendered from the
// `<brand>.svg` beside it. The SVG stays the source and carries the provenance. `png.json` pins the
// SHA-256 of both, so a drawing that changed without its PNG (or a PNG nobody reviewed) fails here.
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(import.meta.dirname, "..");
const SRC = join(ROOT, "packages/ui/registry/brand-marks");
/** The marks web and phone draw from a PNG, in order. */
const PNG_MARKS = ["google", "microsoft"];
const PINS = join(SRC, "png.json");
const PNG_SIGNATURE = Buffer.from("89504e470d0a1a0a", "hex");
const WEB_OUT = join(ROOT, "packages/ui/registry/ui/brand-marks");
const LOADERS = join(ROOT, "packages/ui/registry/ui/brand-logo.tsx");

/** The drawing without its provenance, titles and white space: the shapes are never touched. */
function readMark(file) {
  const source = readFileSync(join(SRC, file), "utf8");
  if (!source.startsWith("<!-- "))
    throw new Error(`${file}: its first comment must name the source`);
  const svg = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/\s+/g, " ")
    .replace(/> </g, "><")
    .trim();
  if (!svg.startsWith("<svg") || !/\sviewBox="/.test(svg))
    throw new Error(`${file}: needs one <svg> with a viewBox`);
  if (
    /<script|<style|<foreignObject|currentColor|\son\w+=|href="(?!#|data:)/.test(
      svg,
    )
  )
    throw new Error(
      `${file}: a mark is shapes only (no script, style, currentColor or outside link)`,
    );
  return svg;
}

const files = () =>
  readdirSync(SRC)
    .filter((f) => f.endsWith(".svg"))
    .sort();
const brands = () =>
  files()
    .filter((f) => !f.endsWith(".dark.svg"))
    .map((f) => f.slice(0, -4))
    .sort();

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
/** A reviewed pair stays together in both the web registry and the phone package. */
function readPngMarks(pin = false) {
  const pins = existsSync(PINS) ? JSON.parse(readFileSync(PINS, "utf8")) : {};
  const marks = new Map();
  for (const name of PNG_MARKS) {
    const svg = readMark(`${name}.svg`);
    const png = readFileSync(join(SRC, `${name}.png`));
    const [, w, h] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg) ?? [];
    if (
      !png.subarray(0, 8).equals(PNG_SIGNATURE) ||
      png[25] !== 6 ||
      png.readUInt32BE(16) * Number(h) !== png.readUInt32BE(20) * Number(w)
    )
      throw new Error(
        `${name}.png must be an RGBA PNG with the proportions of its source`,
      );
    const next = { svg: sha256(svg), png: sha256(png) };
    const prev = pins[name];
    if (prev && prev.svg !== next.svg && prev.png === next.png)
      throw new Error(`${name}.svg changed. Render a new PNG before pinning.`);
    if (!pin && (prev?.svg !== next.svg || prev?.png !== next.png))
      throw new Error(
        `Review ${name}.svg and ${name}.png and run node tooling/gen-brand-marks.mjs --pin`,
      );
    pins[name] = next;
    marks.set(name, png);
  }
  if (pin) writeFileSync(PINS, JSON.stringify(pins, null, 2) + "\n");
  return marks;
}

const dataUrl = (svg) =>
  `data:image/svg+xml,${svg
    .replace(/"/g, "'")
    .replace(/[%#<>]/g, (c) => encodeURIComponent(c))}`;
const pascal = (slug) =>
  slug.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase());

export function writeWebBrandMarks() {
  const names = brands();
  const dark = new Set(files().filter((f) => f.endsWith(".dark.svg")));
  for (const f of dark)
    if (!names.includes(f.slice(0, -9)))
      throw new Error(`${f}: has no light mark beside it`);
  // Checked before the old modules go, so a bad PNG leaves the tree as it was.
  const pngs = readPngMarks();
  rmSync(WEB_OUT, { recursive: true, force: true });
  mkdirSync(WEB_OUT, { recursive: true });
  for (const name of names) {
    const png = pngs.get(name);
    const light = png
      ? `data:image/png;base64,${png.toString("base64")}`
      : dataUrl(readMark(`${name}.svg`));
    const lines = [
      `import {`,
      `  BrandMarkImage,`,
      `  type BrandMarkProps,`,
      `} from "@/components/ui/brand-mark-image";`,
      ``,
      `// Generated by tooling/gen-brand-marks.mjs from registry/brand-marks/${name}.${png ? "png" : "svg"}. Do not edit.`,
      `const LIGHT =`,
      `  ${JSON.stringify(light)};`,
    ];
    if (dark.has(`${name}.dark.svg`))
      lines.push(
        `const DARK =`,
        `  ${JSON.stringify(dataUrl(readMark(`${name}.dark.svg`)))};`,
      );
    lines.push(
      ``,
      `/**`,
      ` * One brand's official mark, in a module of its own so only a page that draws it loads it.`,
      ` * \`BrandLogo\` loads it on demand; import it directly only to draw this one brand.`,
      ` *`,
      ` * @example`,
      ` * <${pascal(name)}Mark className="size-5" />`,
      ` */`,
      `export default function ${pascal(name)}Mark(props: BrandMarkProps) {`,
      `  return <BrandMarkImage {...props} light={LIGHT}${dark.has(`${name}.dark.svg`) ? " dark={DARK}" : ""} />;`,
      `}`,
      ``,
    );
    writeFileSync(join(WEB_OUT, `${name}.tsx`), lines.join("\n"));
  }
  // The loader list is written by hand (its types name the brands): every mark has one, and no more.
  const listed = [
    ...readFileSync(LOADERS, "utf8").matchAll(
      /import\("@\/components\/ui\/brand-marks\/([a-z-]+)"\)/g,
    ),
  ]
    .map((m) => m[1])
    .sort();
  if (listed.join() !== names.join())
    throw new Error(
      `brand-logo.tsx loads ${listed.join(", ")}; the marks are ${names.join(", ")}`,
    );
  return names.length;
}

/** The phone's copies (its logo plate is white in both themes, so only the light marks). A mark that
 * needs an SVG filter is left out: `flutter_svg` draws none, and `AppLogo` shows its site icon.
 * A PNG mark ships both files: an app that predates `kBrandPngMarks` still finds its SVG. */
export function writePhoneBrandMarks(dist) {
  const pngs = readPngMarks();
  mkdirSync(join(dist, "brands"), { recursive: true });
  for (const [name, png] of pngs)
    writeFileSync(join(dist, "brands", `${name}.png`), png);
  const drawn = [];
  for (const name of brands()) {
    const svg = readMark(`${name}.svg`);
    if (svg.includes("<filter")) continue;
    writeFileSync(join(dist, "brands", `${name}.svg`), `${svg}\n`);
    drawn.push(name);
  }
  writeFileSync(
    join(dist, "brand_marks.g.dart"),
    `// Generated by vegastack-design tooling/gen-brand-marks.mjs. Do not edit.\n\n` +
      `/// The brands whose official mark is bundled (\`assets/brands/<brand>.svg\`, ICO-11).\n` +
      `const kBrandMarks = <String>{\n${drawn.map((n) => `  '${n}',\n`).join("")}};\n\n` +
      `/// The brands to draw from their transparent PNG (\`assets/brands/<brand>.png\`), not the SVG.\n` +
      `const kBrandPngMarks = <String>{\n${[...pngs.keys()].map((n) => `  '${n}',\n`).join("")}};\n`,
  );
  return drawn.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log(
    process.argv.includes("--pin")
      ? `✓ brand marks: ${readPngMarks(true).size} PNGs pinned in png.json`
      : `✓ brand marks: ${writeWebBrandMarks()} modules`,
  );
