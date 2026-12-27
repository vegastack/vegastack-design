// @vegastack cover@0.205.10 sha256-ztKSXQmDbapOvfL+suanizohtbbjWpDeO6k6o4ICumM=

/* The few shapes every cover is drawn with. Each drawing is a function that writes one SVG, 680 by
   200, whose middle 390 still reads when a phone cuts the sides. Chance comes from a seed, so a
   drawing is the same on every screen, on the server and on the phone. */

/** A number between 0 and 1, the next of its seed's row. */
export type Rnd = () => number;
/** A point of the 680 by 200 field. */
export type Point = readonly [number, number];

/**
 * One drawing before it is written out: its ground, what stands on it, what those shapes refer to,
 * and how much paper grain lies over it.
 */
export interface CoverSheet {
  bg: string;
  inner: string;
  defs: string;
  grain: number;
}

/** The field's width. */
export const W = 680;
/** The field's height. */
export const H = 200;

export const rnd =
  (seed: number): Rnd =>
  () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
export const n1 = (x: number) => +x.toFixed(1);
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const pick = <T>(r: Rnd, a: readonly T[]) =>
  a[Math.floor(r() * a.length)] as T;

/** The entry a list has at a place. */
export const at = <const T>(a: readonly T[], i: number) => a[i] as T;
/** One shape per entry of a list, one after the other. */
export const each = <const T>(
  list: readonly T[],
  draw: (entry: T, i: number) => string,
) => list.map(draw).join("");

export const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
  r = 0,
  e = "",
) =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${c}" ${e}/>`;
export const circ = (x: number, y: number, r: number, c: string, e = "") =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}" ${e}/>`;
export const path = (d: string, c: string, e = "") =>
  `<path d="${d}" fill="${c}" ${e}/>`;
export const line = (d: string, c: string, w = 2, e = "") =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
export const g = (t: string, x: string) => `<g transform="${t}">${x}</g>`;

/** A soft line through points, or a closed soft shape. */
export const smooth = (p: readonly Point[], closed = false) => {
  const n = p.length;
  const at = (i: number) =>
    p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]!;
  let d = `M${n1(p[0]![0])} ${n1(p[0]![1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)] as const;
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return d + (closed ? "Z" : "");
};
export const hill = (f: (x: number) => number, c: string, e = "", step = 34) =>
  path(
    smooth(
      range(Math.ceil(W / step) + 3).map(
        (i) => [(i - 1) * step, f((i - 1) * step)] as const,
      ),
    ) + `L${W + 80} 260L-80 260Z`,
    c,
    e,
  );
export const arch = (x: number, w: number, h: number, c: string, base = H) =>
  path(
    `M${x} ${base}V${base - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${base - h + w / 2}V${base}Z`,
    c,
  );
export const leaf = (
  x: number,
  y: number,
  l: number,
  w: number,
  a: number,
  c: string,
  vein?: string,
) =>
  g(
    `translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})`,
    path(
      `M0 0C${n1(w)} ${n1(-l * 0.25)} ${n1(w * 0.9)} ${n1(-l * 0.7)} 0 ${n1(-l)}C${n1(-w * 0.9)} ${n1(-l * 0.7)} ${n1(-w)} ${n1(-l * 0.25)} 0 0Z`,
      c,
    ) + (vein ? line(`M0 0V${n1(-l * 0.86)}`, vein, 1.2) : ""),
  );
export const semi = (x: number, y: number, r: number, a: number, c: string) =>
  g(
    `translate(${x} ${y}) rotate(${a})`,
    path(`M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z`, c),
  );

/** A ground that runs from one colour to the next, top to bottom: its definition and its paint. */
export const lin = (stops: readonly string[], id = "ground") =>
  [
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((s, k) => `<stop offset="${k / (stops.length - 1)}" stop-color="${s}"/>`).join("")}</linearGradient>`,
    `url(#${id})`,
  ] as const;
export const sheet = (
  bg: string,
  inner: string,
  { grain = 0, defs = "" }: { grain?: number; defs?: string } = {},
): CoverSheet => ({ bg, inner, grain, defs });

/**
 * One drawing written out as a picture of its own. What stands inside it is named after the drawing, so
 * two of them can stand in one document (a PDF) and each still finds its own ground.
 */
export const write = (
  { bg, inner, defs, grain }: CoverSheet,
  drawing: string,
) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}${
    grain
      ? `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.5"/></filter>`
      : ""
  }</defs><rect width="${W}" height="${H}" fill="${bg}"/>${inner}${
    grain
      ? `<rect width="${W}" height="${H}" filter="url(#grain)" opacity="${grain}" style="mix-blend-mode:overlay"/>`
      : ""
  }</svg>`.replace(/( id="|url\(#)/g, `$1${drawing}-`);
