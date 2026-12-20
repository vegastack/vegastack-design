#!/usr/bin/env node
// gen-illustrations (DS-2.23): the one illustration set, from `packages/ui/registry/illustrations/*.svg`
// (drawn to `illustration-lint`'s spec), into what web and phone draw.
//
//   node tooling/gen-illustrations.mjs            web: packages/ui/registry/ui/illustration-art.tsx
//   writePhoneIllustrations(dist)                 phone (from the tokens build): dist/illustrations/
//                                                 <id>.ink.svg + <id>.accent.svg, dist/illustrations.g.dart
//
// The phone draws each asset as two layers (ink and accent) so the accent takes the tone's colour or
// the agent's. `flutter_svg` runs no SVG filters, so a sketch's wobble (the shared `vs-sketch`
// filter: fractalNoise 0.035, 2 octaves, seed 7, displacement 2.6) is baked into the phone paths here:
// every shape is flattened to points and each point moved by the same displacement the browser draws.
//
// Motion (R2): each drawing also carries its STROKE TIMELINE — every drawn stroke in path order (the ink
// layer's contours, then a thread's accent contours; a compound path is split into one path per
// subpath on the web, and the phone's PathMetrics walk the same contours in the same order), its length in viewBox units and where it starts
// and how long it runs inside the draw window, as fractions 0..1. The window's duration is the
// `duration-draw` token; the timeline is pure geometry, so every build and both platforms animate
// identically. `illustration-lint` recomputes it and fails on any drift.
//
// Both outputs list exactly the 17 ids of the set (contract §2, DS-2.23 check r2 #15); a missing or
// extra drawing fails.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { svgLayers } from "./lib/svg-parse.mjs";

const ROOT = join(import.meta.dirname, "..");
const SRC = join(ROOT, "packages/ui/registry/illustrations");
const WEB_OUT = join(ROOT, "packages/ui/registry/ui/illustration-art.tsx");

export const ILLUSTRATION_IDS = [
  "sketch-tasks",
  "sketch-inbox",
  "sketch-library",
  "sketch-recordings",
  "sketch-agent",
  "sketch-search",
  "sketch-permission",
  "sketch-connect",
  "sketch-sales",
  "sketch-spaces",
  "checkin-morning",
  "checkin-evening",
  "checkin-done",
  "checkin-question",
  "thread-brief",
  "thread-result",
  "thread-question",
];

const VIEW = { sketch: [160, 120], checkin: [64, 44], thread: [48, 48] };

/* ------------------------------------------------------------------------ reading the sources */

/** The asset's tone and its two layers' shapes ({ name, attrs }), in source order, read with the
 * same parser illustration-lint checks with (tooling/lib/svg-parse.mjs). */
function read(id) {
  const { tone, ink, accent } = svgLayers(
    readFileSync(join(SRC, `${id}.svg`), "utf8"),
  );
  if (!tone) throw new Error(`${id}.svg: no data-tone`);
  if (!ink || !accent)
    throw new Error(`${id}.svg: needs an ink and an accent layer`);
  for (const [layer, shapes] of [
    ["ink", ink],
    ["accent", accent],
  ])
    if (!shapes.length)
      throw new Error(`${id}.svg: the ${layer} layer draws no shapes`);
  return { id, family: id.split("-")[0], tone, ink, accent };
}

/** Each emitted layer draws exactly its source layer's shapes: a shape the reader dropped fails. */
function assertDrawn(id, layer, source, emitted) {
  const drawn = [
    ...emitted.matchAll(/<(path|rect|circle|line|polyline|polygon|ellipse)\s/g),
  ].length;
  if (drawn !== source.length)
    throw new Error(
      `gen-illustrations: ${id} ${layer} layer emits ${drawn} shapes for ${source.length} in the source`,
    );
}

function readAll() {
  const found = readdirSync(SRC)
    .filter((f) => f.endsWith(".svg"))
    .map((f) => f.slice(0, -4))
    .sort();
  const want = [...ILLUSTRATION_IDS].sort();
  if (found.join() !== want.join())
    throw new Error(
      `gen-illustrations: the set must be exactly the 17 ids.\n  missing: ${want.filter((i) => !found.includes(i)).join(", ") || "none"}\n  extra: ${found.filter((i) => !want.includes(i)).join(", ") || "none"}`,
    );
  return ILLUSTRATION_IDS.map(read);
}

/* ------------------------------------------------------------------------------- contours */

/**
 * A stroked shape as its contours: a path with several absolute `M` subpaths becomes one path per
 * subpath (SVG restarts a dash pattern at every subpath, so each contour draws on its own). Other
 * shapes are one contour. A relative `m` after the first command would change meaning when split,
 * so it fails: draw the subpath with an absolute `M`.
 */
export function contours(shape) {
  if (shape.name !== "path") return [shape];
  const d = shape.attrs.d.trim();
  if (/m/.test(d.slice(1)))
    throw new Error(
      `gen-illustrations: path "${d.slice(0, 24)}…" starts a subpath with a relative m; use an absolute M`,
    );
  const parts = d.split(/(?=M)/).filter((x) => x.trim());
  return parts.map((part) => ({
    ...shape,
    attrs: { ...shape.attrs, d: part.trim() },
  }));
}

/** The shapes the web draws as strokes, one per contour: the ink, and a thread's accent. */
const strokeShapes = (a) => ({
  ink: a.ink.flatMap(contours),
  accent: a.family === "thread" ? a.accent.flatMap(contours) : a.accent,
});

/* --------------------------------------------------------------------------------- web output */

const jsx = (s) =>
  `<${s.name} ${Object.entries(s.attrs)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ")} />`;

export function writeWeb() {
  const art = readAll().map((a) => ({ ...a, ...strokeShapes(a) }));
  for (const a of art) {
    assertDrawn(a.id, "ink", a.ink, a.ink.map(jsx).join(""));
    assertDrawn(a.id, "accent", a.accent, a.accent.map(jsx).join(""));
  }
  const body = art
    .map(
      (a) =>
        `  "${a.id}": {\n    family: "${a.family}",\n    tone: "${a.tone}",\n    accent: (\n      <>\n${a.accent.map((s) => `        ${jsx(s)}`).join("\n")}\n      </>\n    ),\n    ink: (\n      <>\n${a.ink.map((s) => `        ${jsx(s)}`).join("\n")}\n      </>\n    ),\n    strokes: [\n${strokeTimeline(
          a,
        )
          .map((t) => `      ${strokeLiteral(t)},`)
          .join("\n")}\n    ],\n  },`,
    )
    .join("\n");
  const out = `// GENERATED by tooling/gen-illustrations.mjs from registry/illustrations/*.svg (DS-2.23). Do not hand-edit.

import type * as React from "react";

/**
 * The illustration set: ten sketches (empty states), four check-in drawings, three thread drawings.
 *
 * @example
 * ILLUSTRATION_NAMES.filter((name) => name.startsWith("sketch-"));
 */
export const ILLUSTRATION_NAMES = [
${ILLUSTRATION_IDS.map((i) => `  "${i}",`).join("\n")}
] as const;

/**
 * One drawing of the set, by name.
 *
 * @example
 * const art: IllustrationName = "sketch-inbox";
 */
export type IllustrationName = (typeof ILLUSTRATION_NAMES)[number];

/**
 * The drawing's family: its viewBox, stroke weight and how its accent is painted.
 *
 * @example
 * illustrationArt("thread-result").family; // "thread"
 */
export type IllustrationFamily = "sketch" | "checkin" | "thread";

/**
 * One drawing: its family, its own tone (\`agent\`: the thread's agent colour) and its two layers.
 *
 * @example
 * const { family, tone } = illustrationArt("sketch-tasks");
 */
export interface IllustrationArt {
  family: IllustrationFamily;
  tone: string;
  accent: React.ReactNode;
  ink: React.ReactNode;
  /** The stroke timeline \`animate\` draws with: one entry per stroke, in path order. */
  strokes: readonly IllustrationStroke[];
}

/**
 * One stroke of a drawing's timeline (generated from its geometry): its length in viewBox units, and
 * when it starts and how long it runs inside the draw window, as fractions of \`duration-draw\`. A
 * dotted stroke (\`stroke-dasharray\`) keeps its dots and fades in over its span instead.
 *
 * @example
 * illustrationArt("sketch-inbox").strokes[0]; // { length: 249.1, start: 0, span: 0.726 }
 */
export interface IllustrationStroke {
  length: number;
  start: number;
  span: number;
  dotted?: true;
}

/** Every drawing of the set, by name. */
const ILLUSTRATION_ART: Record<IllustrationName, IllustrationArt> = {
${body}
};

/**
 * One drawing of the set: its family, tone and layers.
 *
 * @example
 * illustrationArt("checkin-morning").tone; // "orange"
 */
export function illustrationArt(name: IllustrationName): IllustrationArt {
  return ILLUSTRATION_ART[name];
}
`;
  writeFileSync(WEB_OUT, out);
  return art.length;
}

/* ------------------------------------------------------- the sketch wobble, as the browser draws it */

// feTurbulence, from the SVG 1.1 filter effects reference implementation.
const BSize = 0x100;
const BM = 0xff;
const PerlinN = 0x1000;
const RAND_m = 2147483647;
const RAND_a = 16807;
const RAND_q = 127773;
const RAND_r = 2836;

function makeTurbulence(seedIn) {
  const random = (s) => {
    s = RAND_a * (s % RAND_q) - RAND_r * Math.floor(s / RAND_q);
    if (s <= 0) s += RAND_m;
    return s;
  };
  let seed = Math.round(seedIn);
  if (seed <= 0) seed = -(seed % (RAND_m - 1)) + 1;
  if (seed > RAND_m - 1) seed = RAND_m - 1;
  const lattice = new Array(BSize + BSize + 2).fill(0);
  const gradient = [0, 1, 2, 3].map(() =>
    Array.from({ length: BSize + BSize + 2 }, () => [0, 0]),
  );
  let i;
  for (let k = 0; k < 4; k++) {
    for (i = 0; i < BSize; i++) {
      lattice[i] = i;
      for (let j = 0; j < 2; j++) {
        seed = random(seed);
        gradient[k][i][j] = ((seed % (BSize + BSize)) - BSize) / BSize;
      }
      const s = Math.hypot(gradient[k][i][0], gradient[k][i][1]);
      gradient[k][i][0] /= s;
      gradient[k][i][1] /= s;
    }
  }
  while (--i) {
    const k = lattice[i];
    seed = random(seed);
    const j = seed % BSize;
    lattice[i] = lattice[j];
    lattice[j] = k;
  }
  for (i = 0; i < BSize + 2; i++) {
    lattice[BSize + i] = lattice[i];
    for (let k = 0; k < 4; k++) gradient[k][BSize + i] = [...gradient[k][i]];
  }
  const sCurve = (t) => t * t * (3 - 2 * t);
  const lerp = (t, a, b) => a + t * (b - a);
  const noise2 = (ch, x, y) => {
    let t = x + PerlinN;
    const bx0 = Math.trunc(t) & BM;
    const bx1 = (bx0 + 1) & BM;
    const rx0 = t - Math.trunc(t);
    const rx1 = rx0 - 1;
    t = y + PerlinN;
    const by0 = Math.trunc(t) & BM;
    const by1 = (by0 + 1) & BM;
    const ry0 = t - Math.trunc(t);
    const ry1 = ry0 - 1;
    const ii = lattice[bx0];
    const jj = lattice[bx1];
    const b00 = lattice[ii + by0];
    const b10 = lattice[jj + by0];
    const b01 = lattice[ii + by1];
    const b11 = lattice[jj + by1];
    const sx = sCurve(rx0);
    const sy = sCurve(ry0);
    let q = gradient[ch][b00];
    let u = rx0 * q[0] + ry0 * q[1];
    q = gradient[ch][b10];
    let v = rx1 * q[0] + ry0 * q[1];
    const a = lerp(sx, u, v);
    q = gradient[ch][b01];
    u = rx0 * q[0] + ry1 * q[1];
    q = gradient[ch][b11];
    v = rx1 * q[0] + ry1 * q[1];
    const b = lerp(sx, u, v);
    return lerp(sy, a, b);
  };
  /** fractalNoise in one channel, 0..1. */
  return (ch, x, y, freq, octaves) => {
    let sum = 0;
    let vx = x * freq;
    let vy = y * freq;
    let ratio = 1;
    for (let n = 0; n < octaves; n++) {
      sum += noise2(ch, vx, vy) / ratio;
      vx *= 2;
      vy *= 2;
      ratio *= 2;
    }
    return Math.min(1, Math.max(0, (sum + 1) / 2));
  };
}

const turbulence = makeTurbulence(7);
// feDisplacementMap with its default channels: alpha for both axes. A destination pixel d shows the
// source at d + D(d); a drawn point s therefore lands where d + D(d) = s, found in two steps.
const SCALE = 2.6;
const offset = (x, y) => SCALE * (turbulence(3, x, y, 0.035, 2) - 0.5);
function displace([x, y]) {
  let dx = x - offset(x, y);
  let dy = y - offset(x, y);
  const o = offset(dx, dy);
  dx = x - o;
  dy = y - o;
  return [dx, dy];
}

/* ------------------------------------------------------------------------ shapes to points */

const STEP = 1.5;

function tokens(d) {
  return [...d.matchAll(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g)].map(
    (m) => m[0],
  );
}

/** A path's subpaths as point lists, each with whether it closes. */
function flatten(d) {
  const t = tokens(d);
  const subs = [];
  let cur = null;
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cmd = "";
  let lastCtrl = null;
  let i = 0;
  const num = () => Number(t[i++]);
  const line = (nx, ny) => {
    const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / STEP));
    for (let k = 1; k <= n; k++)
      cur.pts.push([x + ((nx - x) * k) / n, y + ((ny - y) * k) / n]);
    x = nx;
    y = ny;
  };
  const cubic = (x1, y1, x2, y2, nx, ny) => {
    const len =
      Math.hypot(x1 - x, y1 - y) +
      Math.hypot(x2 - x1, y2 - y1) +
      Math.hypot(nx - x2, ny - y2);
    const n = Math.max(2, Math.ceil(len / STEP));
    for (let k = 1; k <= n; k++) {
      const s = k / n;
      const m = 1 - s;
      cur.pts.push([
        m * m * m * x +
          3 * m * m * s * x1 +
          3 * m * s * s * x2 +
          s * s * s * nx,
        m * m * m * y +
          3 * m * m * s * y1 +
          3 * m * s * s * y2 +
          s * s * s * ny,
      ]);
    }
    lastCtrl = [x2, y2];
    x = nx;
    y = ny;
  };
  const arc = (rx, ry, rot, large, sweep, nx, ny) => {
    // Endpoint to centre parameterisation (SVG 1.1 F.6.5).
    const phi = (rot * Math.PI) / 180;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const x1p = (cos * (x - nx)) / 2 + (sin * (y - ny)) / 2;
    const y1p = (-sin * (x - nx)) / 2 + (cos * (y - ny)) / 2;
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
    if (lam > 1) {
      rx *= Math.sqrt(lam);
      ry *= Math.sqrt(lam);
    }
    const num2 = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
    const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
    let co = Math.sqrt(Math.max(0, num2 / den));
    if (large === sweep) co = -co;
    const cxp = (co * rx * y1p) / ry;
    const cyp = (-co * ry * x1p) / rx;
    const cx = cos * cxp - sin * cyp + (x + nx) / 2;
    const cy = sin * cxp + cos * cyp + (y + ny) / 2;
    const ang = (ux, uy, vx, vy) => {
      const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      return a;
    };
    const th1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
    let dth = ang(
      (x1p - cxp) / rx,
      (y1p - cyp) / ry,
      (-x1p - cxp) / rx,
      (-y1p - cyp) / ry,
    );
    if (!sweep && dth > 0) dth -= 2 * Math.PI;
    if (sweep && dth < 0) dth += 2 * Math.PI;
    const n = Math.max(2, Math.ceil((Math.abs(dth) * Math.max(rx, ry)) / STEP));
    for (let k = 1; k <= n; k++) {
      const a = th1 + (dth * k) / n;
      cur.pts.push([
        cx + rx * Math.cos(a) * cos - ry * Math.sin(a) * sin,
        cy + rx * Math.cos(a) * sin + ry * Math.sin(a) * cos,
      ]);
    }
    x = nx;
    y = ny;
  };
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) cmd = t[i++];
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    switch (cmd.toUpperCase()) {
      case "M": {
        const nx = num() + ox;
        const ny = num() + oy;
        cur = { pts: [[nx, ny]], closed: false };
        subs.push(cur);
        x = sx = nx;
        y = sy = ny;
        cmd = rel ? "l" : "L";
        lastCtrl = null;
        break;
      }
      case "L":
        line(num() + ox, num() + oy);
        lastCtrl = null;
        break;
      case "H":
        line(num() + ox, y);
        lastCtrl = null;
        break;
      case "V":
        line(x, num() + oy);
        lastCtrl = null;
        break;
      case "C": {
        const a = [
          num() + ox,
          num() + oy,
          num() + ox,
          num() + oy,
          num() + ox,
          num() + oy,
        ];
        cubic(...a);
        break;
      }
      case "S": {
        const c1 = lastCtrl
          ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]]
          : [x, y];
        const a = [num() + ox, num() + oy, num() + ox, num() + oy];
        cubic(c1[0], c1[1], ...a);
        break;
      }
      case "A": {
        const rx = num();
        const ry = num();
        const rot = num();
        const large = num();
        const sweep = num();
        arc(rx, ry, rot, large, sweep, num() + ox, num() + oy);
        lastCtrl = null;
        break;
      }
      case "Z":
        if (Math.hypot(x - sx, y - sy) > 1e-6) line(sx, sy);
        cur.closed = true;
        x = sx;
        y = sy;
        lastCtrl = null;
        break;
      default:
        throw new Error(
          `gen-illustrations: path command ${cmd} is not drawn by the set`,
        );
    }
  }
  return subs;
}

function shapePath({ name, attrs: a }) {
  const n = (k) => Number(a[k] ?? 0);
  if (name === "path") return a.d;
  if (name === "circle") {
    const [cx, cy, r] = [n("cx"), n("cy"), n("r")];
    return `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`;
  }
  if (name === "rect") {
    const [x, y, w, h] = [n("x"), n("y"), n("width"), n("height")];
    const r = Math.min(n("rx"), w / 2, h / 2);
    if (!r) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
    return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  }
  throw new Error(`gen-illustrations: <${name}> is not drawn by the set`);
}

const fx = (v) => {
  const s = v.toFixed(2).replace(/\.?0+$/, "");
  return s === "-0" ? "0" : s;
};

/** The shape's path with the wobble baked in (and the accent's offset, which sits under the filter). */
function baked(shape, shift) {
  return flatten(shapePath(shape))
    .map(({ pts, closed }) => {
      const p = pts.map(([x, y]) => displace([x + shift, y + shift]));
      return `M${p.map(([x, y]) => `${fx(x)} ${fx(y)}`).join("L")}${closed ? "Z" : ""}`;
    })
    .join("");
}

const svgAttrs = (s) =>
  Object.entries(s.attrs)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");

/* ---------------------------------------------------------------------------- stroke timeline */

/** How much of the window every stroke runs at least: the overlap that makes the stagger short. */
export const STROKE_OVERLAP = 0.4;

/** A shape's clean-geometry length (the wobble filter moves pixels, never the path's length). */
export function shapeLength(shape) {
  const a = shape.attrs;
  let d;
  if (shape.name === "line")
    d = `M${a.x1 ?? 0} ${a.y1 ?? 0}L${a.x2 ?? 0} ${a.y2 ?? 0}`;
  else if (shape.name === "polyline" || shape.name === "polygon")
    d = `M${a.points}${shape.name === "polygon" ? "Z" : ""}`;
  else d = shapePath(shape);
  let len = 0;
  for (const { pts } of flatten(d))
    for (let i = 1; i < pts.length; i++)
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return len;
}

const r3 = (v) => Math.round(v * 1000) / 1000;

/**
 * The drawing's strokes in path order — the ink, then a thread's accent strokes (sketch and check-in
 * accents are fills, which fade) — each with its length and its slot in the draw window. A stroke
 * starts when the pen has covered the strokes before it, scaled to leave every stroke at least
 * STROKE_OVERLAP of the window; so a long outline takes longer than a tick, and they overlap.
 */
export function strokeTimeline(a) {
  const { ink, accent } = strokeShapes(a);
  const shapes = a.family === "thread" ? [...ink, ...accent] : ink;
  const lens = shapes.map(shapeLength);
  const total = lens.reduce((x, y) => x + y, 0);
  let before = 0;
  return shapes.map((s, i) => {
    const start = r3((before / total) * (1 - STROKE_OVERLAP));
    before += lens[i];
    const end = (before / total) * (1 - STROKE_OVERLAP) + STROKE_OVERLAP;
    return {
      length: Math.round(lens[i] * 10) / 10,
      start,
      span: r3(Math.min(1, end) - start),
      ...(s.attrs["stroke-dasharray"] ? { dotted: true } : {}),
    };
  });
}

export const strokeLiteral = (t) =>
  `{ length: ${t.length}, start: ${t.start}, span: ${t.span}${t.dotted ? ", dotted: true" : ""} }`;

/** Every drawing's timeline by id (what illustration-lint checks the generated web data against). */
export function strokeTimelines() {
  return Object.fromEntries(readAll().map((a) => [a.id, strokeTimeline(a)]));
}

/* ------------------------------------------------------------------------------- phone output */

export function writePhoneIllustrations(dist) {
  const art = readAll();
  const dir = join(dist, "illustrations");
  mkdirSync(dir, { recursive: true });
  for (const a of art) {
    const [w, h] = VIEW[a.family];
    const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">`;
    const strokeW = { sketch: 2.25, checkin: 1.8, thread: 1.6 }[a.family];
    const inkShapes =
      a.family === "sketch"
        ? a.ink.map((s) => `<path d="${baked(s, 0)}" />`)
        : a.ink.map((s) => `<${s.name} ${svgAttrs(s)} />`);
    const accentShapes =
      a.family === "sketch"
        ? a.accent.map((s) => `<path d="${baked(s, 4)}" />`)
        : a.accent.map((s) => `<${s.name} ${svgAttrs(s)} />`);
    assertDrawn(a.id, "ink", a.ink, inkShapes.join(""));
    assertDrawn(a.id, "accent", a.accent, accentShapes.join(""));
    const stroke = (wd) =>
      `fill="none" stroke="currentColor" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"`;
    writeFileSync(
      join(dir, `${a.id}.ink.svg`),
      `${head}<g ${stroke(strokeW)}>${inkShapes.join("")}</g></svg>\n`,
    );
    writeFileSync(
      join(dir, `${a.id}.accent.svg`),
      `${head}<g ${a.family === "thread" ? stroke(2) : 'fill="currentColor" stroke="none"'}>${accentShapes.join("")}</g></svg>\n`,
    );
  }
  const camel = (id) => id.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const dart = `// GENERATED by tooling/gen-illustrations.mjs (DS-2.23). Do not hand-edit.
// The illustration set: each drawing is two SVG assets, ink and accent, tinted separately by
// AppIllustration. Sketches carry their wobble baked into the paths.

/// The drawing's family: its viewBox and how its accent is painted.
enum IllustrationFamily { sketch, checkin, thread }

/// One drawing of the set (the web's \`IllustrationName\`).
enum IllustrationName {
${art
  .map(
    (a) =>
      `  ${camel(a.id)}('${a.id}', IllustrationFamily.${a.family}, '${a.tone}', ${VIEW[a.family][0]}, ${VIEW[a.family][1]})`,
  )
  .join(",\n")};

  const IllustrationName(this.id, this.family, this.tone, this.width, this.height);

  /// The id shared with the web (\`sketch-tasks\`).
  final String id;
  final IllustrationFamily family;

  /// The drawing's tag hue, or \`agent\` (a thread's agent colour).
  final String tone;

  /// The viewBox: width and height.
  final double width;
  final double height;

  String get inkAsset => 'assets/illustrations/$id.ink.svg';
  String get accentAsset => 'assets/illustrations/$id.accent.svg';

  /// The stroke timeline the draw-on animation runs on (the web's \`illustrationArt(name).strokes\`).
  List<IllustrationStroke> get strokes => illustrationStrokes[this]!;
}

/// One stroke of a drawing, in path order (the ink asset's contours, as \`Path.computeMetrics\` walks them,
/// then a thread's accent contours): its
/// clean-geometry length in viewBox units, and when it starts and how long it runs inside the draw
/// window (\`DesignMotion.drawMs\`), as fractions. A dotted stroke fades in over its span instead.
class IllustrationStroke {
  const IllustrationStroke(this.length, this.start, this.span, {this.dotted = false});
  final double length;
  final double start;
  final double span;
  final bool dotted;
}

const illustrationStrokes = <IllustrationName, List<IllustrationStroke>>{
${art
  .map(
    (a) =>
      `  IllustrationName.${camel(a.id)}: [\n${strokeTimeline(a)
        .map(
          (t) =>
            `    IllustrationStroke(${t.length}, ${t.start}, ${t.span}${t.dotted ? ", dotted: true" : ""}),`,
        )
        .join("\n")}\n  ],`,
  )
  .join("\n")}
};
`;
  writeFileSync(join(dist, "illustrations.g.dart"), dart);
  return art.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv.indexOf("--phone");
  if (out > 0) {
    const n = writePhoneIllustrations(
      process.argv[out + 1] ?? "packages/design-tokens/dist",
    );
    console.log(`gen-illustrations: ${n} phone drawings`);
  } else {
    const n = writeWeb();
    console.log(
      `gen-illustrations: ${n} drawings → ${WEB_OUT.slice(ROOT.length + 1)}`,
    );
  }
}
