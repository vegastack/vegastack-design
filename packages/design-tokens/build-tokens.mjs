// Style Dictionary resolves LIGHT once and DARK once, into `:root` and `.dark`. The third scope
// this file used to emit, `.vs-marketing`, is gone with the marketing layer (shadcn reset,
// mandate § 1 non-negotiable 5).
import StyleDictionary from "style-dictionary";
import { format } from "prettier";
import { readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import "./sd-hooks.mjs"; // registers the transforms + format
import {
  DARK_SOURCES,
  LIGHT_SOURCES,
  cssPlatform,
  flatJsonPlatform,
  isCssSemantic,
  isDarkSemantic,
  isLightSemantic,
  tokenConfig,
} from "./sd.config.mjs";
import {
  accentCss,
  accentPrintCss,
  accentsDart,
  accentsJson,
  accentsTs,
  buildAccents,
  toHex,
  parseOklch,
  formatOklch,
} from "./accents.mjs";
import { chartsDart } from "./charts.mjs";
import { heroGrounds } from "./hero-grounds.mjs";
import { writePhoneContract } from "./phone-contract.mjs";
import { writePhoneManifest } from "./phone-manifest.mjs";
import { writePhoneBrandMarks } from "../../tooling/gen-brand-marks.mjs";
import { writePhoneIllustrations } from "../../tooling/gen-illustrations.mjs";
import { writePhoneCovers } from "../../tooling/gen-covers.mjs";
import { verifyThemeParity } from "../../tooling/verify-theme-parity.mjs";

// SD's DTCG color pipeline stringifies oklch() with zero-padded components ("0.5050 0.0030 75.00").
// Compact every oklch() in generated text back to canonical numbers so output stays byte-stable
// (and diffs read like the authored tokens).
const compactOklch = (text) =>
  text.replace(/oklch\(([^)]+)\)/g, (_, inner) => {
    const [nums, alpha] = inner.split("/");
    const compact = nums.trim().split(/\s+/).map(Number).join(" ");
    return alpha != null
      ? `oklch(${compact} / ${Number(alpha)})`
      : `oklch(${compact})`;
  });

// This script owns the complete package build surface. Clean before Style Dictionary writes so the
// later TypeScript bundle can add its artifacts without deleting theme.css/base.css/tokens.json.
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });

// 1. LIGHT -> :root (primitives included only to resolve aliases, filtered OUT of output)
await new StyleDictionary(
  tokenConfig(LIGHT_SOURCES, {
    name: "css",
    config: cssPlatform([
      {
        destination: "_root.css",
        format: "css/variables",
        filter: isCssSemantic,
        options: { selector: ":root", outputReferences: false },
      },
      {
        destination: "_inline.css",
        format: "tailwind/inline-bridge",
        filter: isLightSemantic,
      },
    ]),
  }),
).buildAllPlatforms();

// 2. DARK -> .dark
await new StyleDictionary(
  tokenConfig(DARK_SOURCES, {
    name: "css",
    config: cssPlatform([
      {
        destination: "_dark.css",
        format: "css/variables",
        filter: isDarkSemantic,
        options: { selector: ".dark", outputReferences: false },
      },
    ]),
  }),
).buildAllPlatforms();

// 3. TS/JSON PER THEME — NEVER glob both light+dark into one dictionary (same names collide; Codex R2-F1).
async function flat(sources, needle, dest) {
  await new StyleDictionary(
    tokenConfig(
      sources,
      flatJsonPlatform(dest, (t) => t.filePath.includes(needle)),
    ),
  ).buildAllPlatforms();
  return JSON.parse(readFileSync(`dist/${dest}`, "utf8"));
}
const light = await flat(LIGHT_SOURCES, "semantic.tokens", "_light.json");
const dark = await flat(DARK_SOURCES, "semantic.dark", "_dark.json");

// build assertion: every dark key must have a light counterpart (catches drift/typos)
for (const k of Object.keys(dark))
  if (!(k in light))
    throw new Error(`dark token "${k}" has no light counterpart`);

// `semantic.dark.tokens.json` is a COLOR-ONLY override — radius/font/duration/motion-ease tokens are
// theme-invariant, so they only exist in the light source. Make the dark model SYMMETRIC by inheriting
// every non-overridden token from light (dark color overrides win). Otherwise `tokens.dark.radius`
// (a valid TokenName, since the type is the light keyset) would be `undefined` at runtime (Codex R2).
const darkModel = { ...light, ...dark };

// fail-closed: light and dark must now expose the SAME key set (the type is keyof light).
for (const k of Object.keys(light))
  if (!(k in darkModel))
    throw new Error(`light token "${k}" missing from dark model`);
for (const k of Object.keys(darkModel))
  if (!(k in light))
    throw new Error(`dark token "${k}" has no light counterpart`);

const model = { light, dark: darkModel }; // non-colliding namespaced model, symmetric key sets
writeFileSync("dist/tokens.json", compactOklch(JSON.stringify(model, null, 2)));
writeFileSync(
  "src/tokens.ts",
  `// AUTO-GENERATED — do not edit.\nexport const tokens = ${compactOklch(JSON.stringify(model, null, 2))} as const;\n` +
    `export type Theme = keyof typeof tokens;\nexport type TokenName = keyof (typeof tokens)['light'];\n`,
);

// 3b. COL-27: the accent themes, resolved against the semantic contract (Black IS the contract).
const compactModel = JSON.parse(compactOklch(JSON.stringify(model)));
const accents = buildAccents(compactModel);
writeFileSync("src/accents.ts", accentsTs(accents));

// 4. Add native-control schemes (COL-22), then verify light/dark shape before public output.
function themePart(file, selector, colorScheme) {
  const css = compactOklch(readFileSync(`dist/${file}`, "utf8"));
  const marker = `${selector} {`;
  if (css.split(marker).length !== 2)
    throw new Error(`${file}: expected exactly one ${selector} block`);
  return css.replace(marker, `${marker}\n  color-scheme: ${colorScheme};`);
}

// The `dark` variant is UPSTREAM'S, character for character: `@custom-variant dark (&:is(.dark *))`
// is what `shadcn init` writes into a consumer's `globals.css`, and the `:is()` is load-bearing.
// This file used to emit `(&:where(.dark, .dark *))`, and `:where()` contributes ZERO specificity:
// `.dark\:bg-input\/30:where(.dark, .dark *)` is (0,1,0) where upstream's `:is(.dark *)` is (0,2,0).
// Measured in Batch 5's review artifact on upstream's own outline Button: the rule it ties with,
// `.aria-expanded\:bg-muted[aria-expanded="true"]`, is (0,2,0), so upstream resolves the tie on
// source order and paints `bg-input/30`, while this system silently painted `bg-muted` — an open
// popover trigger, an expanded collapsible, a menubar trigger, every `aria-expanded` control in
// dark mode. The `:where()` form also matches the `.dark` ELEMENT itself, which upstream's does
// not; nothing here puts a `dark:` utility on `<html>`, which is the only element that loses.
// Print is paper: a page printed from dark mode prints in the LIGHT palette. Browsers drop
// backgrounds when printing but keep text colours, so dark-mode ink (near-white) would land on
// white paper. The block restates the light values under `.dark` inside `@media print`, generated
// from the same `:root` block, so it can never drift from it; it is indented, so the shape gate
// (`verify-theme-parity`, which reads top-level blocks) still sees exactly one of each scope.
function printLight(rootCss) {
  const open = rootCss.indexOf(":root {");
  const body = rootCss.slice(
    rootCss.indexOf("{", open) + 1,
    rootCss.lastIndexOf("}"),
  );
  const declarations = body
    .split("\n")
    .filter((line) => /^\s*(color-scheme|--[a-z0-9-]+)\s*:/.test(line))
    .map(
      (line) => `    ${line.trim().replace(/\s*\/\*\*[\s\S]*?\*\/\s*$/, "")}`,
    )
    .join("\n");
  return `@media print {\n  .dark {\n${declarations}\n  }\n${accentPrintCss(accents)}}\n`;
}
const rootPart = themePart("_root.css", ":root", "light");
const themeCss =
  `@custom-variant dark (&:is(.dark *));\n\n` +
  [
    rootPart,
    themePart("_dark.css", ".dark", "dark"),
    accentCss(accents),
    printLight(rootPart),
    compactOklch(readFileSync("dist/_inline.css", "utf8")),
  ].join("\n");
verifyThemeParity(themeCss, { source: "generated dist/theme.css" });
writeFileSync("dist/theme.css", themeCss);
writeFileSync("dist/base.css", readFileSync("src/base.css", "utf8")); // Codex F3: base.css is real + exported
// TYP-21 (DS-2.1): the serif steps are utilities (Tailwind's text-* theme cannot set a family), written
// into utilities.css from tokens/type-platforms.json so the ramp has one source.
const TYPE = JSON.parse(readFileSync("tokens/type-platforms.json", "utf8"));
const remOf = (px) => `${+(px / 16).toFixed(4)}rem`;
const typeRoles = Object.entries(TYPE.steps)
  .filter(([, step]) => step.family === "serif")
  .map(([name, step]) => {
    const w = step.web;
    return [
      `/* ${step.use} */`,
      `@utility text-${name} {`,
      `  font-family: var(--font-family-serif);`,
      `  font-size: ${remOf(w.size)};`,
      `  line-height: ${remOf(w.line)};`,
      `  letter-spacing: ${w.tracking ?? 0}em;`,
      `  font-weight: ${w.weight ?? 400};`,
      ...(step.ink ? [`  color: var(--${step.ink});`] : []),
      `}`,
    ].join("\n");
  })
  .concat(
    // DS-3.3: a page's body and its measure, for running text no part renders. The recipe with
    // headings, lists and tables is `proseDocument` in @vegastack/design.
    [
      `/* a Library page's running text at its measure (DS-3.3) */`,
      `@utility prose-document {`,
      `  max-width: ${remOf(TYPE.document.width)};`,
      `  font-size: ${remOf(TYPE.steps.document.web.size)};`,
      `  line-height: ${remOf(TYPE.steps.document.web.line)};`,
      `  overflow-wrap: anywhere;`,
      `}`,
    ].join("\n"),
  )
  .join("\n\n");
const utilitiesSrc = readFileSync("src/utilities.css", "utf8");
const ROLES =
  /(\/\* @generated type-roles:start[^\n]*\*\/\n)[\s\S]*?(\/\* @generated type-roles:end \*\/)/;
if (!ROLES.test(utilitiesSrc))
  throw new Error(
    "src/utilities.css: the @generated type-roles markers are missing",
  );
// The still grounds (tokens/grounds.json): CSS here, Dart below, and the contrast gate reads the same
// file, so what is proven is what is drawn. `--wash-ax/ay/bx/by` move a pool without a second recipe, and
// `--wash-ground: transparent` lays the same picture over a fill of the host's own (`Card pattern="mesh"`).
const GROUNDS = JSON.parse(readFileSync("tokens/grounds.json", "utf8"));
const groundNames = Object.keys(GROUNDS).filter((k) => !k.startsWith("$"));
const laid = (field, name) =>
  `color-mix(in oklab, var(--color-hero-${field}) var(--${name}), transparent)`;
const groundCss = (name) => {
  const g = GROUNDS[name];
  const mixes = (mode) => [
    ...g.washes.map((w, i) => `--wash-${"ab"[i]}: ${w[mode]}%;`),
    `--wash-base: ${g.base[mode]}%;`,
    ...(g.dots ? [`--wash-dots: ${g.dots[mode]}%;`] : []),
  ];
  const fields = g.washes.map(
    (w, i) =>
      `radial-gradient(${w.w}% ${w.h}% at var(--wash-${"ab"[i]}x, ${w.x}%) var(--wash-${"ab"[i]}y, ${w.y}%), ${laid(w.field, `wash-${"ab"[i]}`)}, transparent ${g.clear}%)`,
  );
  return [
    `/* ${g.use} */`,
    `@utility surface-${name} {`,
    ...mixes("light").map((l) => `  ${l}`),
    `  @variant dark {`,
    ...mixes("dark").map((l) => `    ${l}`),
    `  }`,
    `  background-color: color-mix(in oklab, var(--color-hero-${g.base.field}) var(--wash-base), var(--wash-ground, var(--color-surface)));`,
    `  background-image: ${fields.join(", ")};`,
    ...(g.text ? [`  color: var(--hero-ink);`] : []),
    ...(g.arrangements ?? []).flatMap(([ax, ay, bx, by], i) =>
      i === 0
        ? []
        : [
            `  &[data-arrangement="${i}"] {`,
            `    --wash-ax: ${ax}%;`,
            `    --wash-ay: ${ay}%;`,
            `    --wash-bx: ${bx}%;`,
            `    --wash-by: ${by}%;`,
            `  }`,
          ],
    ),
    ...(g.dots
      ? [
          `  isolation: isolate;`,
          `  &::before {`,
          `    content: "";`,
          `    position: absolute;`,
          `    inset: 0;`,
          `    z-index: -1;`,
          `    pointer-events: none;`,
          `    background-image: radial-gradient(${laid(g.dots.field, "wash-dots")} var(--pattern-dot), transparent calc(var(--pattern-dot) * 1.2));`,
          `    background-size: var(--pattern-dots-gap) var(--pattern-dots-gap);`,
          `    mask-image: radial-gradient(${g.dots.w}% ${g.dots.h}% at var(--wash-ax, ${g.dots.x}%) ${g.dots.y}%, #000, transparent ${g.dots.clear}%);`,
          `  }`,
        ]
      : []),
    `  @media print, (forced-colors: active) {`,
    `    background-image: none;`,
    ...(g.dots ? [`    &::before { display: none; }`] : []),
    `  }`,
    `}`,
  ].join("\n");
};
const GROUND_MARKS =
  /(\/\* @generated grounds:start[^\n]*\*\/\n)[\s\S]*?(\/\* @generated grounds:end \*\/)/;
if (!GROUND_MARKS.test(utilitiesSrc))
  throw new Error(
    "src/utilities.css: the @generated grounds markers are missing",
  );
const groundsCss = await format(
  groundNames.map((name) => groundCss(name)).join("\n\n"),
  { parser: "css" },
);
const utilitiesOut = utilitiesSrc
  .replace(ROLES, `$1${typeRoles}\n$2`)
  .replace(GROUND_MARKS, `$1${groundsCss}$2`);
if (utilitiesOut !== utilitiesSrc)
  writeFileSync("src/utilities.css", utilitiesOut);
writeFileSync("dist/utilities.css", utilitiesOut); // shared @utility helpers (shimmer / scroll-fade / scrollbar)
["_root.css", "_dark.css", "_inline.css", "_light.json", "_dark.json"].forEach(
  (f) => rmSync(`dist/${f}`),
);

// 5. BRD-12 (amended 2026-11-18): the corner roles for every platform, from one source. Web reads
// the CSS variables; the desktop app reads `corner-*` from this package; the Flutter app pulls
// dist/corners.dart (scripts/pull-design-system.sh in the mobile repo). A capsule is 999 (any
// control is fully round at it) and a tile is a fraction of its size.
const pkgVersion = JSON.parse(readFileSync("package.json", "utf8")).version;
const platforms = JSON.parse(
  readFileSync("tokens/corner-platforms.json", "utf8"),
);
const CAPSULE = 999;
const cornerValue = (raw) => {
  if (raw === "9999px") return CAPSULE;
  const rem = /^([\d.]+)rem$/.exec(raw);
  if (rem) return Number(rem[1]) * 16;
  const px = /^([\d.]+)px$/.exec(raw);
  if (px) return Number(px[1]);
  const pct = /^([\d.]+)%$/.exec(raw);
  if (pct) return Number(pct[1]) / 100;
  throw new Error(`corner value not understood: ${raw}`);
};
const base = Object.fromEntries(
  Object.entries(light)
    .filter(([k]) => k.startsWith("corner-"))
    .map(([k, v]) => [k.slice("corner-".length), cornerValue(v)]),
);
const resolveRole = (table, value) =>
  typeof value === "number"
    ? value
    : value === "capsule"
      ? CAPSULE
      : table[value];
const corners = {};
for (const platform of ["pointer", "touch"]) {
  const table = { ...base };
  for (const [role, value] of Object.entries(platforms[platform])) {
    const resolved = resolveRole(table, value);
    if (typeof resolved !== "number")
      throw new Error(`corner ${platform}.${role}: ${value}`);
    table[role] = resolved;
  }
  corners[platform] = table;
}
writeFileSync("dist/accents.json", accentsJson(accents, pkgVersion));
writeFileSync("dist/accents.dart", accentsDart(accents, pkgVersion));
writeFileSync(
  "dist/corners.json",
  JSON.stringify(
    { version: pkgVersion, capsule: CAPSULE, ...corners },
    null,
    2,
  ) + "\n",
);
const camel = (role) => role.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const dartTable = (name, table) =>
  `abstract final class ${name} {\n` +
  Object.entries(table)
    .map(([role, value]) =>
      role === "tile"
        ? `  /// A square tile is rounded at this fraction of its size.\n  static const double tileFraction = ${value};`
        : `  static const double ${camel(role)} = ${Number.isInteger(value) ? value.toFixed(1) : value};`,
    )
    .join("\n") +
  `\n}\n`;
writeFileSync(
  "dist/corners.dart",
  `// GENERATED from @vegastack/design-tokens ${pkgVersion} (BRD-12) — do not edit.\n` +
    `// Pull a release with scripts/pull-design-system.sh; change a value in the design system.\n\n` +
    `/// The corner roles on a touch platform, in logical pixels. A capsule is ${CAPSULE}.\n` +
    dartTable("DesignCorners", corners.touch),
);

// 6. The chart colours for the Flutter app's port of `chart-scene` (charts.mjs), pulled like
// corners.dart and accents.dart.
writeFileSync("dist/charts.dart", chartsDart(compactModel, pkgVersion));

// 7. TYP-21 for the Flutter app: the font families and the serif steps (logical pixels, tracking
// in em), pulled like corners.dart.
const dartHeader = (rows) =>
  `// GENERATED from @vegastack/design-tokens ${pkgVersion} (${rows}) — do not edit.\n` +
  `// Pull a release with scripts/pull-design-system.sh; change a value in the design system.\n\n`;
const firstFamily = (value) =>
  value
    .split(",")[0]
    .trim()
    .replace(/^["']|["']$/g, "");
const dbl = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const dartStep = (name, step) => {
  const p = step.phone;
  const family = step.family === "serif" ? "serifFamily" : "sansFamily";
  return (
    `  /// ${step.use}.\n` +
    `  static const ${step.dart} = (size: ${p.size.toFixed(1)}, line: ${p.line.toFixed(1)}, weight: ${p.weight ?? 400}, tracking: ${dbl(p.tracking ?? 0)}, family: ${family});`
  );
};
const doc = TYPE.document;
writeFileSync(
  "dist/type.dart",
  dartHeader("TYP-21, TYP-22") +
    `/// The type families and the ramp (DS-2.1). Sizes and lines in logical pixels, tracking in em.\n` +
    `abstract final class DesignType {\n` +
    `  static const sansFamily = '${firstFamily(light["font-family-sans"])}';\n` +
    `  static const monoFamily = '${firstFamily(light["font-family-mono"])}';\n` +
    `  static const serifFamily = '${firstFamily(light["font-family-serif"])}';\n` +
    `  static const pixelFamily = '${firstFamily(light["font-family-pixel"])}';\n\n` +
    Object.entries(TYPE.steps)
      .map(([name, step]) => dartStep(name, step))
      .join("\n") +
    `\n\n  /// Space between paragraphs of chat text.\n  static const chatParagraphGap = ${TYPE.steps.chat.paragraphGap.toFixed(1)};\n\n` +
    ["h1", "h2", "h3"]
      .map(
        (h) =>
          `  /// A Library page's ${h.toUpperCase()} (prose-document).\n  static const document${h.toUpperCase()} = (size: ${doc[h].size.toFixed(1)}, line: ${doc[h].line.toFixed(1)}, weight: ${doc[h].weight}, tracking: 0.0, family: sansFamily);`,
      )
      .join("\n") +
    `\n  static const documentWidth = ${doc.width.toFixed(1)};\n\n` +
    `  /// TYP-22: a Library page's title in its reading view (kept until R2; use displayLg).\n  static const serifReadingTitle = (size: 32.0, line: 40.0, weight: 400, tracking: -0.02);\n\n` +
    `  /// TYP-22: long-form reading prose, line height as a multiple.\n  static const prose = (size: 16.0, height: 1.65);\n}\n`,
);
const argb = (text) => {
  const hex = toHex(text).slice(1);
  const alpha = hex.length === 8 ? hex.slice(6) : "ff";
  return `Color(0x${(alpha + hex.slice(0, 6)).toUpperCase()})`;
};
// 8. BRD-14, COL-32, LAY-27 and the motion durations (MOT-14/16) for the Flutter app.
const surfaceRows = [
  ["canvas", "canvas"],
  ["surface", "surface"],
  ["surfaceEdge", "surface-edge"],
  ["raised", "raised"],
  ["card", "card"],
  ["presence", "presence"],
  ["presenceGlow", "presence-glow"],
];
const surfaceSet = (mode) =>
  `(\n` +
  surfaceRows
    .map(
      ([field, token]) => `    ${field}: ${argb(compactModel[mode][token])},`,
    )
    .join("\n") +
  `\n  )`;
writeFileSync(
  "dist/surfaces.dart",
  dartHeader("BRD-14, COL-32") +
    `import 'dart:ui' show Color;\n\n` +
    `/// The tonal steps (canvas, surface, raised; card = surface, no border), the resting surface's\n` +
    `/// own 1px edge (surfaceEdge, drawn inside the box) and Black's agent\n` +
    `/// presence. An accent's presence is in accents.dart.\n` +
    `abstract final class DesignSurfaces {\n` +
    `  static const light = ${surfaceSet("light")};\n\n` +
    `  static const dark = ${surfaceSet("dark")};\n}\n`,
);
// 8b. R17 / COL-30: the pipeline stage hues for the Flutter app (phone Sales), the same ordered
// list `stageColor` reads on web: stage 1 to 6 by a stage's place, and Won's success green.
const stageRows = [
  ["stage1", "stage-1"],
  ["stage2", "stage-2"],
  ["stage3", "stage-3"],
  ["stage4", "stage-4"],
  ["stage5", "stage-5"],
  ["stage6", "stage-6"],
  ["won", "stage-won"],
];
const stageSet = (mode) =>
  `(\n` +
  stageRows
    .map(
      ([field, token]) => `    ${field}: ${argb(compactModel[mode][token])},`,
    )
    .join("\n") +
  `\n  )`;
writeFileSync(
  "dist/stages.dart",
  dartHeader("R17, COL-30") +
    `import 'dart:ui' show Color;\n\n` +
    `/// Pipeline stage hues: stage1 to stage6 by a stage's place (no green, red, grey or presence),\n` +
    `/// and won, the success green. A lost stage is the neutral ink, not a hue here.\n` +
    `abstract final class DesignStages {\n` +
    `  static const light = ${stageSet("light")};\n\n` +
    `  static const dark = ${stageSet("dark")};\n}\n`,
);
const ms = (token) => parseInt(String(light[token]), 10);
const px = (token) => {
  const v = String(light[token]);
  const n = parseFloat(v);
  return (v.endsWith("rem") ? n * 16 : n).toFixed(1);
};
const curve = (token) => {
  const m = /cubic-bezier\(([^)]+)\)/.exec(String(light[token]));
  return m ? `Cubic(${m[1]})` : null;
};
const motionRows = [
  "instant",
  "quick",
  "quick-exit",
  "state",
  "state-exit",
  "layout",
  "panel",
  "panel-exit",
  "stream-word",
  "loader-frame",
  "loader-dots",
  "indeterminate",
  "complete-hold",
  "draw",
  "draw-exit",
  "stagger-step",
  "page",
];
const SOURCE = JSON.parse(readFileSync("tokens/semantic.tokens.json", "utf8"));
const springOf = (token) => {
  const s = SOURCE[token].$extensions["com.vegastack.spring"];
  return `SpringDescription(mass: ${s.mass.toFixed(1)}, stiffness: ${s.stiffness.toFixed(1)}, damping: ${s.damping.toFixed(1)})`;
};
const springPoints = (token) =>
  /linear\(([^)]+)\)/
    .exec(String(light[token]))[1]
    .split(",")
    .map((x) => Number(x.trim()));
/** A CSS `linear()` easing as [stop, value] pairs: a point's missing stop is the first's 0, the
 * last's 1, or spread evenly between its known neighbours (CSS Easing 2 §2.4). */
const linearEase = (token) => {
  const body = /^linear\(([^)]+)\)$/.exec(String(light[token]).trim());
  if (!body) throw new Error(`${token}: not a linear() easing`);
  const pts = body[1].split(",").map((part) => {
    const [value, stop] = part.trim().split(/\s+/);
    return [stop === undefined ? null : parseFloat(stop) / 100, Number(value)];
  });
  if (pts[0][0] === null) pts[0][0] = 0;
  if (pts.at(-1)[0] === null) pts.at(-1)[0] = 1;
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] !== null) continue;
    let j = i;
    while (pts[j][0] === null) j++;
    const from = pts[i - 1][0];
    for (let k = i; k < j; k++)
      pts[k][0] = from + ((pts[j][0] - from) * (k - i + 1)) / (j - i + 1);
  }
  if (
    pts.some(
      ([stop, value], i) =>
        !Number.isFinite(stop) ||
        !Number.isFinite(value) ||
        (i && stop < pts[i - 1][0]),
    )
  )
    throw new Error(`${token}: linear() stops must be numbers in order`);
  return pts;
};
const dartDouble = (v) => {
  const text = String(Number(v.toFixed(4)));
  return text.includes(".") ? text : `${text}.0`;
};
const dartList = (values) => `[${values.map(dartDouble).join(", ")}]`;
const springEase = linearEase("motion-ease-spring");
const seconds = (token) => `Duration(milliseconds: ${ms(token)})`;
writeFileSync(
  "dist/motion.dart",
  dartHeader("MOT-14, MOT-16, LAY-27, DS-2.6") +
    `import 'package:flutter/animation.dart' show Cubic, Curve;\nimport 'package:flutter/physics.dart' show SpringDescription;\n\n` +
    `/// A CSS \`linear()\` easing as a curve: straight segments through (stop, value) points.\n` +
    `final class DesignLinearCurve extends Curve {\n  const DesignLinearCurve(this.stops, this.values);\n\n` +
    `  /// Where each point sits in the animation, 0 to 1, in order.\n  final List<double> stops;\n\n` +
    `  /// The eased value at each stop (may overshoot 1).\n  final List<double> values;\n\n` +
    `  @override\n  double transformInternal(double t) {\n    for (var i = 1; i < stops.length; i++) {\n` +
    `      if (t <= stops[i]) {\n        final span = stops[i] - stops[i - 1];\n        if (span <= 0) return values[i];\n` +
    `        return values[i - 1] + (values[i] - values[i - 1]) * (t - stops[i - 1]) / span;\n      }\n    }\n    return values.last;\n  }\n}\n\n` +
    `/// The motion durations (milliseconds) and easings, and the layout measures (logical pixels).\n` +
    `abstract final class DesignMotion {\n` +
    motionRows
      .map((r) => `  static const ${camel(r)}Ms = ${ms(`duration-${r}`)};`)
      .join("\n") +
    `\n\n` +
    ["standard", "enter", "exit", "emphasized"]
      .map((e) => `  static const ${e} = ${curve(`motion-ease-${e}`)};`)
      .join("\n") +
    `\n  /// DS-2.6: the spring ease (\`motion-ease-spring\`), its linear() points and the curve through them.\n` +
    `  static const springEasePoints = ${dartList(springEase.map(([, v]) => v))};\n  static const springEaseStops = ${dartList(springEase.map(([t]) => t))};\n` +
    `  static const springEase = DesignLinearCurve(springEaseStops, springEasePoints);\n` +
    `  static const springSheet = ${springOf("motion-spring-sheet")};\n` +
    `  static const springDrawer = ${springOf("motion-spring-drawer")};\n` +
    `  /// The same springs sampled at 25 even steps (the CSS linear() easings).\n` +
    `  static const springSheetPoints = [${springPoints("motion-spring-sheet").join(", ")}];\n` +
    `  static const springDrawerPoints = [${springPoints("motion-spring-drawer").join(", ")}];\n` +
    `  static const drawerScale = ${light["drawer-scale"]};\n  static const drawerRadius = ${px("drawer-radius")};\n` +
    `  static const staggerMax = ${light["stagger-max"]};\n  static const pageLift = ${px("page-lift")};\n` +
    `  static const heroPeriod = ${seconds("hero-period")};\n  static const heroConicPeriod = ${seconds("hero-conic-period")};\n` +
    `  static const skeletonPeriod = ${seconds("skeleton-period")};\n  static const workingShimmerPeriod = ${seconds("working-shimmer-period")};\n` +
    `  static const spinPeriod = ${seconds("duration-spin")};\n  static const breathPeriod = ${seconds("duration-breath")};\n` +
    `\n}\n\nabstract final class DesignLayout {\n` +
    `  static const readingWidth = ${px("container-reading")};\n` +
    `  static const pageWidth = ${px("container-page")};\n` +
    `  static const panelWidth = ${px("spacing-panel")};\n` +
    `  static const pageBarHeight = ${px("spacing-page-bar")};\n}\n`,
);

// 9. DS-2.2–2.5: colours, files, hero, space, shadows and behaviour for every platform, from the
// DTCG sources above. Dart carries each colour as ARGB with its alpha (Flutter composites at
// paint); flat outputs (email) composite through accents.mjs's compositeRgb8.
const dartColor = argb;
const isColor = (v) => typeof v === "string" && v.startsWith("oklch(");
const colorNames = Object.keys(compactModel.light).filter((k) =>
  isColor(compactModel.light[k]),
);
const dartName = (k) => k.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const colorFields = colorNames.map(dartName);
writeFileSync(
  "dist/colors.dart",
  dartHeader("DS-2.2, COL-35") +
    `import 'dart:ui' show Color;\n\n` +
    `/// Every semantic colour and tag, light and dark (DS-2.2). Translucent colours keep their alpha.\n` +
    `final class DesignColors {\n  const DesignColors({\n` +
    colorFields.map((f) => `    required this.${f},`).join("\n") +
    `\n  });\n\n` +
    colorFields.map((f) => `  final Color ${f};`).join("\n") +
    `\n\n` +
    ["light", "dark"]
      .map(
        (mode) =>
          `  static const ${mode} = DesignColors(\n` +
          colorNames
            .map(
              (k) => `    ${dartName(k)}: ${dartColor(compactModel[mode][k])},`,
            )
            .join("\n") +
          `\n  );`,
      )
      .join("\n\n") +
    `\n\n  /// COL-35: your bubble's ground is the agent colour (or unread) at this share over background.\n` +
    `  static const bubbleTintLight = 0.08;\n  static const bubbleTintDark = 0.15;\n}\n`,
);
const FILE_KINDS = Object.keys(light)
  .filter((k) => /^file-[a-z]+$/.test(k) && k !== "file-mono")
  .map((k) => k.slice(5));
const fileSet = (mode) =>
  `(\n` +
  FILE_KINDS.map(
    (kind) =>
      `    ${kind}: (ink: ${argb(compactModel[mode][`file-${kind}`])}, subtle: ${argb(compactModel[mode][`file-${kind}-subtle`])}, text: ${argb(compactModel[mode][`file-${kind}-text`])}),`,
  ).join("\n") +
  `\n    mono: (ink: ${argb(compactModel[mode]["file-mono-ink"])}, subtle: ${argb(compactModel[mode]["file-mono"])}, text: ${argb(compactModel[mode]["muted-foreground"])}),\n  )`;
writeFileSync(
  "dist/files.dart",
  dartHeader("DS-2.4") +
    `import 'dart:ui' show Color;\n\n` +
    `/// A file tile's ink, subtle fill and text per kind (FileTileKind), light and dark (DS-2.4).\n` +
    `abstract final class DesignFileColors {\n  static const light = ${fileSet("light")};\n\n  static const dark = ${fileSet("dark")};\n}\n`,
);
const alphaOf = (text) => parseOklch(text).alpha;
const withAlpha = (text, a) => {
  const { components } = parseOklch(text);
  return argb(formatOklch(components, a));
};
// The grounds as `src/utilities.css` draws them: the one recipe for the phone's stops.
const HERO = heroGrounds(utilitiesOut);
const heroMix = (mode) => {
  const { base, a, b, c } = HERO.aurora.mix[mode];
  return `(base: ${base}, fields: [${a}, ${b}, ${c}])`;
};
const [grainA, grainB] = HERO.washes["surface-grain-soft"];
const heroSet = (mode) => {
  const m = compactModel[mode];
  const mix = HERO.aurora.mix[mode];
  return (
    `(\n` +
    `    a: ${withAlpha(m["hero-a"], mix.a)},\n    b: ${withAlpha(m["hero-b"], mix.b)},\n    c: ${withAlpha(m["hero-c"], mix.c)},\n` +
    `    ink: ${argb(m["hero-ink"])},\n    inkMuted: ${argb(m["hero-ink-muted"])},\n` +
    `    lilacA: ${argb(m["hero-lilac-a"])},\n    lilacB: ${argb(m["hero-lilac-b"])},\n    lilacC: ${argb(m["hero-lilac-c"])},\n` +
    `    warmA: ${withAlpha(m["hero-warm-a"], grainA.mix[mode])},\n    warmB: ${withAlpha(m["hero-warm-b"], grainB.mix[mode])},\n    warmC: ${withAlpha(m["hero-warm-c"], grainB.mix[mode])},\n` +
    `    dotsInk: ${argb(m["pattern-dots-ink"])},\n    isoInk: ${argb(m["pattern-iso-ink"])},\n` +
    `    illustrationAccentAlpha: ${mode === "light" ? "1.0" : "0.3"},\n  )`
  );
};
// The still grounds for the phone, from the same tokens/grounds.json the CSS is written from.
const frac = (n) => dbl(+(n / 100).toFixed(4));
const washDart = (w) =>
  `(field: ${"abc".indexOf(w.field)}, x: ${frac(w.x)}, y: ${frac(w.y)}, w: ${frac(w.w)}, h: ${frac(w.h)}, light: ${frac(w.light)}, dark: ${frac(w.dark)})`;
const groundDart = (name) => {
  const g = GROUNDS[name];
  return (
    `  /// ${g.use}\n  static const ${camel(name)} = DesignGround(\n` +
    `    washes: [${g.washes.map(washDart).join(", ")}],\n` +
    `    base: (field: ${"abc".indexOf(g.base.field)}, light: ${frac(g.base.light)}, dark: ${frac(g.base.dark)}),\n` +
    `    clear: ${frac(g.clear)},\n` +
    (g.dots
      ? `    dots: ${washDart(g.dots)},\n    dotsClear: ${frac(g.dots.clear)},\n`
      : "") +
    (g.arrangements
      ? `    arrangements: [${g.arrangements.map((a) => `[${a.map(frac).join(", ")}]`).join(", ")}],\n`
      : "") +
    `  );`
  );
};
writeFileSync(
  "dist/hero.dart",
  dartHeader("DS-2.5") +
    `import 'dart:ui' show Color;\n\n` +
    `/// One radial field: which of the tone's colours (0 a, 1 b, 2 c), its centre and radii as fractions of\n/// the box, and how much of it each theme lays.\n` +
    `typedef DesignWash = ({int field, double x, double y, double w, double h, double light, double dark});\n\n` +
    `/// A still ground (tokens/grounds.json): [washes] over the surface tinted by [base], each clear at\n/// [clear]; [dots] is a dot grid under a mask of its own; [arrangements] move the two pools of a cover.\n` +
    `class DesignGround {\n  const DesignGround({required this.washes, required this.base, required this.clear, this.dots, this.dotsClear = 1, this.arrangements = const []});\n` +
    `  final List<DesignWash> washes;\n  final ({int field, double light, double dark}) base;\n  final double clear;\n  final DesignWash? dots;\n  final double dotsClear;\n  final List<List<double>> arrangements;\n}\n\n` +
    `/// Hero grounds, patterns and illustration fills (DS-2.5). Stops carry the alpha they are laid at.\n` +
    `abstract final class DesignHero {\n  static const light = ${heroSet("light")};\n\n  static const dark = ${heroSet("dark")};\n\n` +
    `  /// The aurora (surface-aurora): a solid base of field ${HERO.aurora.base} mixed into the surface, and three fields on\n  /// two layers that overhang the card by [auroraOverhang] on every side and drift by [auroraDrift].\n  /// Fields: (x, y) centre and (w, h) radii as fractions of the layer; each fades to clear at 70%.\n` +
    `  static const auroraFields = [${["a", "b", "c"]
      .map((k) => HERO.aurora.fields[k])
      .map(
        ({ x, y, w, h }) =>
          `(x: ${dbl(x)}, y: ${dbl(y)}, w: ${dbl(w)}, h: ${dbl(h)})`,
      )
      .join(", ")}];\n` +
    `  /// Which field (0 a, 1 b, 2 c) tints the solid base.\n  static const auroraBase = ${"abc".indexOf(HERO.aurora.base)};\n` +
    `  static const auroraOverhang = ${HERO.aurora.overhang};\n` +
    `  /// The loop's stops: (dx, dy) as fractions of the layer, and its scale. Fields a and c run it over [period]; b runs it backwards over 1.5 of it.\n` +
    `  static const auroraDrift = [${HERO.aurora.drift
      .map(
        ({ at, dx, dy, scale }) =>
          `(at: ${dbl(at)}, dx: ${dbl(dx)}, dy: ${dbl(dy)}, scale: ${dbl(scale)})`,
      )
      .join(", ")}];\n` +
    `  /// What each field, and the base, lays down, whatever the tone: set a stop to this alpha, never multiply (a, b and c already carry it).\n` +
    `  static const auroraMixLight = ${heroMix("light")};\n  static const auroraMixDark = ${heroMix("dark")};\n  static const auroraGrain = 0.18;\n` +
    `  /// Conic ring: orange, pink, purple, blue, orange around a surface centre (closest-side at 50% 55%, solid to ${HERO.conic.centre.solidTo * 100}%).\n` +
    `  static const conicStops = ['orange', 'pink', 'purple', 'blue', 'orange'];\n  static const conicCentre = (x: ${HERO.conic.centre.x}, y: ${HERO.conic.centre.y}, solidTo: ${HERO.conic.centre.solidTo});\n` +
    `  /// How strongly the ring lies on its base (${HERO.conic.base.color.replace("tag-", "")} mixed into the surface by [conicBase]).\n` +
    `  static const conicRingLight = ${HERO.conic.ring.light};\n  static const conicRingDark = ${HERO.conic.ring.dark};\n  static const conicBase = ${HERO.conic.base.mix};\n` +
    `  /// Grain-soft: orange 30% top-left and pink 26% bottom-right washes, 120%×90%, clear at 60%; still.\n` +
    `  static const grainSoftWashes = [(hue: 'orange', alpha: ${dbl(grainA.mix.light)}, x: ${dbl(grainA.x)}, y: ${dbl(grainA.y)}), (hue: 'pink', alpha: ${dbl(grainB.mix.light)}, x: ${dbl(grainB.x)}, y: ${dbl(grainB.y)})];\n` +
    `${groundNames.map(groundDart).join("\n")}\n` +
    `  /// The grain texture: noise at 0.35 alpha laid at 30% (multiply light, screen dark).\n  static const grainAlpha = 0.35;\n  static const grainOpacity = 0.3;\n` +
    `  static const dot = ${px("pattern-dot")};\n  static const dotsGap = ${px("pattern-dots-gap")};\n  static const isoGap = ${px("pattern-iso-gap")};\n` +
    `  static const illustrationFillOffset = ${px("illustration-fill-offset")};\n` +
    `  static const period = Duration(milliseconds: ${ms("hero-period")});\n  static const conicPeriod = Duration(milliseconds: ${ms("hero-conic-period")});\n}\n`,
);
const PHONE_SPACE = { "space-section": 24, "space-gutter": 16 };
const space = (token) =>
  PHONE_SPACE[token] !== undefined ? PHONE_SPACE[token].toFixed(1) : px(token);
writeFileSync(
  "dist/space.dart",
  dartHeader("DS-2.3, LAY-33") +
    `/// Spacing on the phone, in logical pixels (DS-2.3).\n` +
    `abstract final class DesignSpace {\n  static const unit = 4.0;\n` +
    [
      ["xxs", 4],
      ["xs", 8],
      ["sm", 12],
      ["md", 16],
      ["lg", 20],
      ["xl", 24],
      ["xxl", 32],
      ["xxxl", 40],
    ]
      .map(([n, v]) => `  static const ${n} = ${v.toFixed(1)};`)
      .join("\n") +
    `\n` +
    [
      ["row", "space-row"],
      ["card", "space-card"],
      ["section", "space-section"],
      ["gutter", "space-gutter"],
      ["rowInset", "row-inset"],
      ["rowInsetCard", "row-inset-card"],
      ["threadTurn", "thread-turn"],
      ["threadSame", "thread-same"],
      ["threadMore", "thread-more"],
      ["threadDayAfter", "thread-day-after"],
      ["bubblePaddingX", "bubble-padding-x"],
      ["bubblePaddingY", "bubble-padding-y"],
      ["scrollEdge", "scroll-edge"],
      ["scrollEdgeX", "scroll-edge-x"],
    ]
      .map(([n, t]) => `  static const ${n} = ${space(t)};`)
      .join("\n") +
    `\n}\n`,
);
/** One layer of a CSS shadow token, `x y blur spread oklch(0 0 0 / a)`, as [x, y, blur, spread, a]. */
const shadowOf = (token) => {
  const m = light[token].match(
    /^(\S+) (\S+) (\S+) (\S+) oklch\(0 0 0 \/ ([\d.]+)\)$/,
  );
  if (!m) throw new Error(`${token}: expected x y blur spread and a black`);
  return m.slice(1).map(parseFloat);
};
const SHADOWS = {
  sm: [[0, 1, 3, 0, 0.06]],
  // The composer at rest (its 0.5 px border edge is the widget's own) and the drawer's pushed screen.
  composer: [[0, 8, 24, 0, 0.08]],
  drawer: [shadowOf("drawer-shadow")],
  field: [
    [0, 1, 2, 0, 0.04],
    [0, 4, 12, -2, 0.08],
  ],
  lift: [[0, 2, 12, 0, 0.06]],
  overlay: [
    [0, 4, 16, 0, 0.08],
    [0, 1, 3, 0, 0.06],
  ],
  floating: [
    [0, 4, 12, 0, 0.14],
    [0, 1, 3, 0, 0.08],
  ],
};
const boxShadow = ([x, y, blur, spread, a], color) =>
  `BoxShadow(offset: Offset(${x.toFixed(1)}, ${y.toFixed(1)}), blurRadius: ${blur.toFixed(1)}, spreadRadius: ${spread.toFixed(1)}, color: ${color ?? argb(formatOklch([0, 0, 0], a))})`;
const hairline = `BoxShadow(spreadRadius: 1.0, color: ${argb(compactModel.dark["thread-hairline"])})`;
writeFileSync(
  "dist/shadows.dart",
  dartHeader("DS-2.3, T16") +
    `import 'package:flutter/painting.dart' show BoxShadow, Offset;\nimport 'dart:ui' show Brightness, Color;\n\n` +
    `/// Elevation (DS-2.3): light casts soft shadows; dark draws a 1 px hairline instead (T16).\n` +
    `abstract final class DesignShadows {\n` +
    Object.entries(SHADOWS)
      .map(
        ([n, layers]) =>
          `  static const ${n} = [${layers.map((l) => boxShadow(l)).join(", ")}];`,
      )
      .join("\n") +
    `\n  static const darkHairline = [${hairline}];\n` +
    `  /// Phone glass chrome: 0 8 24 -8, black 16% light / 60% dark, under a 0.5 px edge and an inset highlight.\n` +
    `  static const glassLight = [${boxShadow([0, 8, 24, -8, 0], argb(compactModel.light["glass-shadow"]))}];\n` +
    `  static const glassDark = [${boxShadow([0, 8, 24, -8, 0], argb(compactModel.dark["glass-shadow"]))}];\n` +
    `  /// The glass shadow for a brightness (contract §1.3): \`DesignShadows.glass(Theme.of(context).brightness)\`.\n` +
    `  static List<BoxShadow> glass(Brightness brightness) => brightness == Brightness.dark ? glassDark : glassLight;\n}\n`,
);
// The phone chrome's one material (R2): the drawer, the tab bar, floating search and the capsules.
const glassSet = (mode) => {
  const m = compactModel[mode];
  return (
    `(\n    fill: ${argb(m["glass-fill"])},\n    solid: ${argb(m["glass-solid"])},\n    edge: ${argb(m["glass-edge"])},\n` +
    `    highlight: ${argb(m["glass-highlight"])},\n    ink: ${argb(m["glass-ink"])},\n    inkMuted: ${argb(m["glass-ink-muted"])},\n  )`
  );
};
writeFileSync(
  "dist/glass.dart",
  dartHeader("DS-2.2, R2") +
    `import 'dart:ui' show Brightness, Color;\n\n` +
    `/// The phone chrome's one translucent material: the drawer, the tab bar, floating search and the\n` +
    `/// capsules. [solid] replaces [fill] and the blur with Reduce Transparency or Increase Contrast on. Text\n` +
    `/// on it takes [ink] and [inkMuted], held to 4.5:1 over any content (tooling/contrast-check.mjs). The\n` +
    `/// shadow under it is \`DesignShadows.glass\`.\n` +
    `abstract final class DesignGlass {\n  static const light = ${glassSet("light")};\n\n  static const dark = ${glassSet("dark")};\n\n` +
    `  /// The set for a brightness: \`DesignGlass.of(Theme.of(context).brightness)\`.\n` +
    `  static ({Color fill, Color solid, Color edge, Color highlight, Color ink, Color inkMuted}) of(Brightness brightness) => brightness == Brightness.dark ? dark : light;\n\n` +
    `  /// How far it blurs what is under it, as a CSS radius: Flutter's sigma is half of it.\n  static const blur = ${px("glass-blur")};\n` +
    `  /// The width of the edge and of the top highlight.\n  static const edgeWidth = ${px("glass-edge-width")};\n` +
    `  /// How much it saturates what it blurs.\n  static const saturate = ${Number(light["glass-saturate"])};\n}\n`,
);
const BEHAVIOUR = [
  ["feedbackRevert", "behaviour-feedback-revert", "ms"],
  ["autosaveDebounce", "behaviour-autosave-debounce", "ms"],
  ["searchDebounce", "behaviour-search-debounce", "ms"],
  ["hoverOpenDelay", "behaviour-hover-open-delay", "ms"],
  ["hoverCloseDelay", "behaviour-hover-close-delay", "ms"],
  ["tooltipOpenDelay", "behaviour-tooltip-open-delay", "ms"],
  ["tooltipCloseDelay", "behaviour-tooltip-close-delay", "ms"],
  ["offsetAttached", "behaviour-offset-attached", "px"],
  ["offsetDetached", "behaviour-offset-detached", "px"],
  ["collisionPadding", "behaviour-collision-padding", "px"],
];
writeFileSync(
  "dist/behaviour.dart",
  dartHeader("DS-2.3") +
    `/// Interaction timings and popup offsets, one value on every platform (DS-2.3).\n` +
    `abstract final class DesignBehaviour {\n` +
    BEHAVIOUR.map(([n, t, u]) =>
      u === "ms"
        ? `  static const ${n} = Duration(milliseconds: ${ms(t)});`
        : `  static const ${n} = ${px(t)};`,
    ).join("\n") +
    `\n}\n`,
);
writeFileSync(
  "../design/src/behaviour.generated.ts",
  `// AUTO-GENERATED from @vegastack/design-tokens (behaviour-* tokens, DS-2.3) — do not edit.\n` +
    `export const BEHAVIOUR = {\n` +
    BEHAVIOUR.map(
      ([n, t, u]) =>
        `  ${u === "ms" ? `${n}Ms` : n}: ${u === "ms" ? ms(t) : parseFloat(String(light[t]))},`,
    ).join("\n") +
    `\n} as const;\n`,
);

// 10. DS-2.7: the haptics table for the phone.
const HAPTICS = JSON.parse(readFileSync("tokens/haptics.json", "utf8"));
for (const [moment, kind] of Object.entries(HAPTICS.moments))
  if (!HAPTICS.kinds.includes(kind))
    throw new Error(`haptics.json: ${moment} plays unknown kind "${kind}"`);
writeFileSync(
  "dist/haptics.dart",
  dartHeader("DS-2.7") +
    `/// The haptic a moment plays (DS-2.7). \`none\` plays nothing.\n` +
    `enum HapticKind { ${HAPTICS.kinds.join(", ")} }\n\n` +
    `abstract final class DesignHaptics {\n` +
    Object.entries(HAPTICS.moments)
      .map(([moment, kind]) => `  static const ${moment} = HapticKind.${kind};`)
      .join("\n") +
    `\n}\n`,
);

// DS-2.16: the phone pulls every artifact above through one manifest (phone-manifest.mjs).
writePhoneContract(pkgVersion);
// DS-2.23: the illustration set, two layers per drawing, the sketch wobble baked into the paths.
writePhoneIllustrations("dist");
// The 54 page covers, written out once from the drawings' code.
await writePhoneCovers("dist");
// P71: the bundled brand marks, by connection.
writePhoneBrandMarks("dist");
const phoneArtifacts = writePhoneManifest(pkgVersion);

console.log(
  `tokens built: dist/theme.css, dist/base.css, dist/tokens.json, dist/corners.json, dist/corners.dart, dist/accents.json, dist/accents.dart, dist/charts.dart, dist/type.dart, dist/surfaces.dart, dist/stages.dart, dist/motion.dart, src/tokens.ts, src/accents.ts, dist/phone-manifest.json (${phoneArtifacts} phone artifacts)`,
);
