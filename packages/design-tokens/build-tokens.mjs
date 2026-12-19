// Style Dictionary resolves LIGHT once and DARK once, into `:root` and `.dark`. The third scope
// this file used to emit, `.vs-marketing`, is gone with the marketing layer (shadcn reset,
// mandate § 1 non-negotiable 5).
import StyleDictionary from "style-dictionary";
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
} from "./accents.mjs";
import { chartsDart } from "./charts.mjs";
import { writePhoneContract } from "./phone-contract.mjs";
import { writePhoneManifest } from "./phone-manifest.mjs";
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
  .join("\n\n");
const utilitiesSrc = readFileSync("src/utilities.css", "utf8");
const ROLES =
  /(\/\* @generated type-roles:start[^\n]*\*\/\n)[\s\S]*?(\/\* @generated type-roles:end \*\/)/;
if (!ROLES.test(utilitiesSrc))
  throw new Error(
    "src/utilities.css: the @generated type-roles markers are missing",
  );
const utilitiesOut = utilitiesSrc.replace(ROLES, `$1${typeRoles}\n$2`);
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
  "stream-word",
];
writeFileSync(
  "dist/motion.dart",
  dartHeader("MOT-14, MOT-16, LAY-27") +
    `import 'package:flutter/animation.dart' show Cubic;\n\n` +
    `/// The motion durations (milliseconds) and easings, and the layout measures (logical pixels).\n` +
    `abstract final class DesignMotion {\n` +
    motionRows
      .map((r) => `  static const ${camel(r)}Ms = ${ms(`duration-${r}`)};`)
      .join("\n") +
    `\n\n` +
    ["standard", "enter", "exit", "emphasized"]
      .map((e) => `  static const ${e} = ${curve(`motion-ease-${e}`)};`)
      .join("\n") +
    `\n}\n\nabstract final class DesignLayout {\n  static const readingWidth = 720.0;\n  static const panelWidth = 320.0;\n  static const pageBarHeight = 48.0;\n}\n`,
);

// DS-2.16: the phone pulls every artifact above through one manifest (phone-manifest.mjs).
writePhoneContract(pkgVersion);
const phoneArtifacts = writePhoneManifest(pkgVersion);

console.log(
  `tokens built: dist/theme.css, dist/base.css, dist/tokens.json, dist/corners.json, dist/corners.dart, dist/accents.json, dist/accents.dart, dist/charts.dart, dist/type.dart, dist/surfaces.dart, dist/stages.dart, dist/motion.dart, src/tokens.ts, src/accents.ts, dist/phone-manifest.json (${phoneArtifacts} phone artifacts)`,
);
