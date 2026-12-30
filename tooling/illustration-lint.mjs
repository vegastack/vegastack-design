#!/usr/bin/env node
// illustration-lint (DS-5.8): every VegaStack illustration asset is drawn to its family's spec, so
// the web part can tint it and the phone generator can split it into an ink and an accent layer.
//
// Three families, named by the file name's prefix (the namespace: `checkin-question` and
// `thread-question` are different drawings):
//
//   sketch-*   viewBox 0 0 160 120 · ink 2.25 · accent is a FILL layer offset translate(4 4) ·
//              the whole drawing inside <g filter="url(#vs-sketch)">, the one shared wobble filter
//              (feTurbulence fractalNoise 0.035, 2 octaves; feDisplacementMap scale 2.6)
//   checkin-*  viewBox 0 0 64 44 · ink 1.8 · accent is a FILL layer, no offset · no filter
//   thread-*   viewBox 0 0 48 48 · ink 1.6 · accent is a STROKE layer at 2 · no filter ·
//              data-tone="agent" (the part tints it with the agent's colour)
//
// Every asset: a root data-tone (a tag hue, or "agent" for thread); exactly one
// <g data-layer="accent"> and one <g data-layer="ink">, and every shape inside one of them; the ink
// layer is fill="none" stroke="currentColor" with round caps and joins; the accent layer paints
// with var(--illustration-accent) only; no shape overrides its layer's paint or stroke width; at
// most 24 shapes; no text, gradients, images, styles, scripts, or colour literals. The root <svg>
// carries only xmlns, viewBox, data-tone and aria-hidden; no element but the two layers (and the
// sketch wrapper's filter) sets paint, and no element has a style attribute. Layer order: accent
// then ink for sketch and check-in (the fill sits under the line work), ink then accent for thread.
//
// Motion: a sketch's moving shapes carry `data-move=""` (shapes only, sketch only), and every sketch of
// the registry set moves: `motion.json` beside the drawings has one entry per sketch with moving
// shapes and none for anything else. An entry pivots inside the viewBox, lasts 4 to 20 seconds, and
// its keys run from 0 to 1 in order, at rest at both ends, posed only by x, y, r, sx, sy and o.
//
//   node tooling/illustration-lint.mjs                 the registry set and the skill's references
//   node tooling/illustration-lint.mjs <file.svg>…     the given files
//
// It runs inside `pnpm lint`. Zero files found fails: an empty inventory means the layout moved.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import {
  parseSvg as parse,
  SVG_SHAPES,
  walkSvg as walk,
} from "./lib/svg-parse.mjs";

const ROOT = join(import.meta.dirname, "..");
const DEFAULT_DIRS = [
  "packages/ui/registry/illustrations",
  "packages/design/skills/vegastack-illustrations/references/svg",
];
const TONES = new Set([
  "blue",
  "cyan",
  "gray",
  "green",
  "lime",
  "magenta",
  "orange",
  "pink",
  "purple",
  "red",
  "yellow",
]);
const ACCENT = "var(--illustration-accent)";
const SHAPES = SVG_SHAPES;
const BANNED = new Set([
  "text",
  "tspan",
  "textPath",
  "linearGradient",
  "radialGradient",
  "meshgradient",
  "pattern",
  "image",
  "style",
  "script",
  "foreignObject",
  "use",
  "mask",
  "clipPath",
]);
const FAMILIES = {
  sketch: {
    viewBox: "0 0 160 120",
    ink: "2.25",
    accent: "fill",
    offset: "translate(4 4)",
    filter: true,
    order: ["accent", "ink"], // the offset fill sits under the line work
  },
  checkin: {
    viewBox: "0 0 64 44",
    ink: "1.8",
    accent: "fill",
    order: ["accent", "ink"],
  },
  thread: {
    order: ["ink", "accent"], // the agent-coloured stroke draws over the ink
    viewBox: "0 0 48 48",
    ink: "1.6",
    accent: "stroke",
    accentWidth: "2",
    tone: "agent",
  },
};
const MAX_SHAPES = 24;
// The root <svg> carries these and nothing else: no colour, style, size or paint of its own.
const ROOT_ATTRS = new Set(["xmlns", "viewBox", "data-tone", "aria-hidden"]);
// Paint, anywhere in the tree. Only the two layers set paint (and the sketch wrapper its filter).
const PAINT = new Set([
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-miterlimit",
  "opacity",
  "fill-opacity",
  "stroke-opacity",
  "color",
  "stop-color",
  "stop-opacity",
  "flood-color",
  "flood-opacity",
  "lighting-color",
  "paint-order",
  "mix-blend-mode",
  "filter",
  "mask",
  "clip-path",
]);
const LAYER_PAINT = new Set([
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
]);
// Paint attributes a shape inside a layer may not set: the layer owns them.
const LAYER_OWNED = [
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "style",
  "opacity",
  "fill-opacity",
  "stroke-opacity",
  "filter",
  "transform",
];

function lint(file) {
  const out = [];
  const name = basename(file, ".svg");
  const family = Object.keys(FAMILIES).find((f) => name.startsWith(`${f}-`));
  if (!family) {
    return [
      `name "${name}" has no family prefix (sketch-, checkin-, thread-): names are namespaced by family`,
    ];
  }
  if (!/^[a-z]+(-[a-z0-9]+)+$/.test(name))
    out.push(`name "${name}" must be lowercase kebab-case`);
  const spec = FAMILIES[family];

  let parsed;
  try {
    parsed = parse(readFileSync(file, "utf8"));
  } catch (e) {
    return [`not well-formed: ${e.message}`];
  }
  const { root, text } = parsed;
  if (text.length) out.push(`text content is not allowed ("${text[0]}")`);
  const svgs = root.children.filter((c) => c.name === "svg");
  if (root.children.length !== 1 || svgs.length !== 1)
    return [...out, "the file must hold exactly one root <svg>"];
  const svg = svgs[0];

  if (svg.attrs.viewBox !== spec.viewBox)
    out.push(
      `${family}: viewBox must be "${spec.viewBox}" (is "${svg.attrs.viewBox ?? "missing"}")`,
    );
  const tone = svg.attrs["data-tone"];
  if (spec.tone) {
    if (tone !== spec.tone)
      out.push(
        `${family}: data-tone must be "${spec.tone}" (the part tints it with the agent's colour)`,
      );
  } else if (!TONES.has(tone)) {
    out.push(
      `data-tone must be one tag hue (${[...TONES].join(", ")}), is "${tone ?? "missing"}"`,
    );
  }
  for (const k of Object.keys(svg.attrs))
    if (!ROOT_ATTRS.has(k))
      out.push(
        `<svg ${k}="${svg.attrs[k]}">: the root carries only ${[...ROOT_ATTRS].join(", ")}`,
      );
  if (svg.attrs["aria-hidden"] !== "true")
    out.push(
      'root needs aria-hidden="true": an illustration is decoration; the words beside it carry the meaning',
    );

  const all = [...walk(svg)];
  for (const el of all) {
    if (BANNED.has(el.name))
      out.push(
        `<${el.name}> is not allowed (no text, gradients, images, styles, scripts or references)`,
      );
    for (const [k, v] of Object.entries(el.attrs)) {
      if (
        /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(|oklab\(/i.test(v) &&
        k !== "id"
      )
        out.push(
          `<${el.name} ${k}="${v}">: colour literals are not allowed; ink is currentColor, the accent ${ACCENT}`,
        );
      if (
        /url\(/.test(v) &&
        !(family === "sketch" && k === "filter" && v === "url(#vs-sketch)")
      )
        out.push(
          `<${el.name} ${k}="${v}">: no url() references${family === "sketch" ? " except the shared filter" : ""}`,
        );
      if (k.startsWith("on"))
        out.push(`<${el.name} ${k}>: event handlers are not allowed`);
      if (k === "style")
        out.push(
          `<${el.name} style="${v}">: style attributes are not allowed; paint belongs to the layers`,
        );
      if (PAINT.has(k)) {
        const isLayer = el.name === "g" && "data-layer" in el.attrs;
        const isWrapper =
          family === "sketch" &&
          el.name === "g" &&
          k === "filter" &&
          v === "url(#vs-sketch)";
        if (!(isLayer && LAYER_PAINT.has(k)) && !isWrapper)
          out.push(
            `<${el.name} ${k}="${v}">: paint is set only on the ink and accent layers`,
          );
      }
    }
  }

  // The filter: the sketch family's one shared wobble, nothing for the others.
  const filters = all.filter((e) => e.name === "filter");
  if (spec.filter) {
    const f = filters[0];
    const turb = f?.children.find((c) => c.name === "feTurbulence");
    const disp = f?.children.find((c) => c.name === "feDisplacementMap");
    if (
      filters.length !== 1 ||
      f.attrs.id !== "vs-sketch" ||
      !turb ||
      !disp ||
      f.children.length !== 2
    )
      out.push(
        'sketch: exactly one <filter id="vs-sketch"> holding feTurbulence and feDisplacementMap',
      );
    else {
      if (
        turb.attrs.type !== "fractalNoise" ||
        turb.attrs.baseFrequency !== "0.035" ||
        turb.attrs.numOctaves !== "2"
      )
        out.push(
          'sketch: feTurbulence must be type="fractalNoise" baseFrequency="0.035" numOctaves="2"',
        );
      if (disp.attrs.in !== "SourceGraphic" || disp.attrs.scale !== "2.6")
        out.push(
          'sketch: feDisplacementMap must be in="SourceGraphic" scale="2.6"',
        );
    }
  } else if (filters.length) {
    out.push(`${family}: no filters (only the sketch family wobbles)`);
  }

  // Layers.
  const layers = all.filter((e) => e.name === "g" && "data-layer" in e.attrs);
  const accent = layers.filter((g) => g.attrs["data-layer"] === "accent");
  const ink = layers.filter((g) => g.attrs["data-layer"] === "ink");
  const other = layers.filter(
    (g) => !["accent", "ink"].includes(g.attrs["data-layer"]),
  );
  if (accent.length !== 1)
    out.push(
      `exactly one accent layer <g data-layer="accent"> (found ${accent.length})`,
    );
  if (ink.length !== 1)
    out.push(
      `exactly one ink layer <g data-layer="ink"> (found ${ink.length})`,
    );
  for (const g of other)
    out.push(`unknown layer "${g.attrs["data-layer"]}" (ink or accent)`);
  if (accent.length === 1 && ink.length === 1) {
    const order = layers
      .map((g) => g.attrs["data-layer"])
      .filter((n) => n === "accent" || n === "ink");
    if (order.join() !== spec.order.join())
      out.push(
        `${family}: layers go ${spec.order.join(" then ")} (found ${order.join(" then ")})`,
      );
  }
  for (const g of layers) {
    for (let p = g.parent; p && p !== svg; p = p.parent)
      if (p.attrs["data-layer"])
        out.push(
          `layer "${g.attrs["data-layer"]}" is nested inside layer "${p.attrs["data-layer"]}"`,
        );
  }

  // Wrapper: sketch layers sit inside the filtered group; the others sit at the root.
  for (const g of layers) {
    if (spec.filter) {
      if (
        g.parent?.name !== "g" ||
        g.parent.attrs.filter !== "url(#vs-sketch)" ||
        g.parent.parent !== svg
      )
        out.push(
          `sketch: layer "${g.attrs["data-layer"]}" must sit directly inside <g filter="url(#vs-sketch)">`,
        );
    } else if (g.parent !== svg) {
      out.push(
        `${family}: layer "${g.attrs["data-layer"]}" must sit directly inside <svg>`,
      );
    }
  }

  // Every shape inside exactly one layer; shapes don't override their layer's paint.
  const shapes = all.filter((e) => SHAPES.has(e.name));
  if (shapes.length > MAX_SHAPES)
    out.push(`${shapes.length} shapes; the cap is ${MAX_SHAPES}`);
  if (!shapes.length) out.push("no shapes drawn");
  // Each layer draws something: the generator splits them into two assets, and an empty one is a
  // blank phone layer (R1 Codex tooling #10).
  for (const g of layers)
    if (![...walk(g)].some((e) => SHAPES.has(e.name)))
      out.push(`layer "${g.attrs["data-layer"]}" draws no shapes`);
  for (const s of shapes) {
    let layer = null;
    for (let p = s.parent; p; p = p.parent)
      if (p.attrs?.["data-layer"]) {
        layer = p;
        break;
      }
    if (!layer) {
      out.push(`<${s.name}> sits outside the ink and accent layers`);
      continue;
    }
    for (const k of LAYER_OWNED)
      if (k in s.attrs)
        out.push(
          `<${s.name} ${k}="${s.attrs[k]}"> in the ${layer.attrs["data-layer"]} layer: paint and stroke width belong to the layer`,
        );
  }
  const extra = all.filter(
    (e) =>
      e.name === "g" &&
      !("data-layer" in e.attrs) &&
      !(spec.filter && e.attrs.filter === "url(#vs-sketch)"),
  );
  for (const g of extra) {
    for (const k of LAYER_OWNED)
      if (k in g.attrs)
        out.push(
          `<g ${k}="${g.attrs[k]}">: only the two layers (and the sketch wrapper) set paint`,
        );
  }

  if (ink.length === 1) {
    const a = ink[0].attrs;
    if (a.fill !== "none") out.push('ink layer: fill="none"');
    if (a.stroke !== "currentColor")
      out.push('ink layer: stroke="currentColor"');
    if (a["stroke-width"] !== spec.ink)
      out.push(
        `${family}: ink stroke-width must be ${spec.ink} (is ${a["stroke-width"] ?? "missing"})`,
      );
    if (a["stroke-linecap"] !== "round" || a["stroke-linejoin"] !== "round")
      out.push("ink layer: round caps and joins");
    if (a.transform) out.push("ink layer: no transform");
  }
  if (accent.length === 1) {
    const a = accent[0].attrs;
    if (spec.accent === "fill") {
      if (a.fill !== ACCENT)
        out.push(`${family}: the accent is a fill layer, fill="${ACCENT}"`);
      if (a.stroke !== "none")
        out.push(`${family}: accent fill layer has stroke="none"`);
      if ((a.transform ?? null) !== (spec.offset ?? null))
        out.push(
          spec.offset
            ? `${family}: accent layer is offset transform="${spec.offset}"`
            : `${family}: accent layer has no transform`,
        );
    } else {
      if (a.fill !== "none" || a.stroke !== ACCENT)
        out.push(
          `${family}: the accent is a stroke layer, fill="none" stroke="${ACCENT}"`,
        );
      if (a["stroke-width"] !== spec.accentWidth)
        out.push(`${family}: accent stroke-width must be ${spec.accentWidth}`);
      if (a["stroke-linecap"] !== "round" || a["stroke-linejoin"] !== "round")
        out.push("accent layer: round caps and joins");
      if (a.transform) out.push("accent layer: no transform");
    }
  }
  for (const el of all) {
    if (!("data-move" in el.attrs)) continue;
    if (family !== "sketch")
      out.push(`<${el.name} data-move>: only a sketch moves`);
    else if (!SHAPES.has(el.name))
      out.push(`<${el.name} data-move>: only shapes move, never a group`);
    else if (el.attrs["data-move"] !== "")
      out.push(
        `<${el.name} data-move="${el.attrs["data-move"]}">: data-move=""`,
      );
  }
  return out;
}

const POSE = new Set(["x", "y", "r", "sx", "sy", "o"]);
const atRest = (k) => k && typeof k === "object" && Object.keys(k).length === 0;

/** The registry set's motion.json against its drawings: one valid entry per moving sketch. */
function lintMotion(dir) {
  const out = [];
  const file = join(dir, "motion.json");
  const ids = readdirSync(dir)
    .filter((f) => f.endsWith(".svg"))
    .map((f) => f.slice(0, -4));
  if (!existsSync(file)) return ["motion.json: missing (every sketch moves)"];
  let motion;
  try {
    motion = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    return [`motion.json: ${e.message}`];
  }
  for (const id of ids) {
    const moving = readFileSync(join(dir, `${id}.svg`), "utf8").includes(
      "data-move",
    );
    const sketch = id.startsWith("sketch-");
    if (sketch && !moving)
      out.push(`${id}: a sketch has one moving part (data-move)`);
    if (moving && !motion[id])
      out.push(`${id}: moving shapes but no motion.json entry`);
  }
  for (const [id, m] of Object.entries(motion)) {
    const at = `motion.json ${id}`;
    if (!ids.includes(id) || !id.startsWith("sketch-")) {
      out.push(`${at}: not a sketch of the set`);
      continue;
    }
    const [x, y] = m.at ?? [];
    if (!(x >= 0 && x <= 160 && y >= 0 && y <= 120))
      out.push(`${at}: "at" pivots inside the 160 × 120 viewBox`);
    if (!(m.dur >= 4 && m.dur <= 20))
      out.push(
        `${at}: "dur" is 4 to 20 seconds (now and then, never a flicker)`,
      );
    const keys = Array.isArray(m.keys) ? m.keys : [];
    if (keys.length < 3) out.push(`${at}: at least three keys`);
    if (keys[0]?.[0] !== 0 || !atRest(keys[0]?.[1]))
      out.push(`${at}: the first key is [0, {}], the drawing at rest`);
    if (keys.at(-1)?.[0] !== 1 || !atRest(keys.at(-1)?.[1]))
      out.push(`${at}: the last key is [1, {}], the drawing at rest`);
    keys.forEach(([t, pose], i) => {
      if (i && !(t > keys[i - 1][0]))
        out.push(`${at}: key ${i} comes after the one before`);
      for (const k of Object.keys(pose ?? {}))
        if (!POSE.has(k))
          out.push(`${at}: key ${i} poses "${k}" (x, y, r, sx, sy, o only)`);
    });
  }
  return out;
}

const args = process.argv.slice(2);
let files = args;
if (!args.length) {
  files = DEFAULT_DIRS.filter((d) => existsSync(join(ROOT, d))).flatMap((d) =>
    readdirSync(join(ROOT, d))
      .filter((f) => f.endsWith(".svg"))
      .sort()
      .map((f) => join(ROOT, d, f)),
  );
}
if (!files.length) {
  console.error(
    `✗ illustration-lint: no SVG found under ${DEFAULT_DIRS.join(", ")} — the layout moved and this gate is blind.`,
  );
  process.exit(1);
}
const problems = files.flatMap((f) =>
  lint(f).map((p) => `${relative(ROOT, f) || f}: ${p}`),
);
if (!args.length)
  problems.push(
    ...lintMotion(join(ROOT, DEFAULT_DIRS[0])).map(
      (p) => `${DEFAULT_DIRS[0]}/${p}`,
    ),
  );
if (problems.length) {
  console.error(
    `✗ illustration-lint: ${problems.length} problem${problems.length === 1 ? "" : "s"}`,
  );
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(
  `✓ illustration-lint: ${files.length} illustration${files.length === 1 ? "" : "s"} drawn to their family's spec.`,
);
