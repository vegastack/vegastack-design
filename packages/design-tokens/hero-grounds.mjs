// What the hero grounds and washes draw, read from `src/utilities.css`: the mixes, the aurora's
// fields and drift, the conic ring's strength, and each wash's stops. The CSS is the one place they are
// written; the contrast gate (`tooling/contrast-check.mjs`) samples these numbers and the phone's
// `hero.dart` is generated from them. A shape this cannot read throws, never falls back.
import { readFileSync } from "node:fs";

const SOURCE = new URL("./src/utilities.css", import.meta.url);
export const readUtilities = () => readFileSync(SOURCE, "utf8");

/** The text between the braces that open at or after `from`. */
function body(css, from) {
  const open = css.indexOf("{", from);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error("hero-grounds: a block in utilities.css never closes");
}
function block(css, head) {
  const at = css.indexOf(`${head} {`);
  if (at < 0)
    throw new Error(`hero-grounds: utilities.css has no \`${head}\` block`);
  return body(css, at);
}
function must(text, re, what) {
  const m = re.exec(text);
  if (!m) throw new Error(`hero-grounds: cannot read ${what} in utilities.css`);
  return m;
}
const num = (text) =>
  text.endsWith("%") ? Number(text.slice(0, -1)) / 100 : Number(text);

/** A utility's custom property in each theme: its own value, and its `@variant dark` one. */
function perTheme(utility, name) {
  let light = utility;
  let dark = "";
  for (let at; (at = light.indexOf("@variant dark {")) >= 0;) {
    const inner = body(light, at);
    dark += inner;
    light =
      light.slice(0, at) +
      light.slice(light.indexOf(inner, at) + inner.length + 1);
  }
  const value = (text) =>
    new RegExp(`${name}:\\s*([^;]+);`, "u").exec(text)?.[1];
  const own = value(light);
  if (own === undefined)
    throw new Error(`hero-grounds: cannot read ${name} in utilities.css`);
  return { light: own, dark: value(dark) ?? own };
}

const FIELD =
  /radial-gradient\(\s*([\d.]+%) ([\d.]+%) at ([\d.]+%) ([\d.]+%),\s*color-mix\(in oklab, var\(--color-([a-z-]+)\) (var\(--hero-[a-z-]+\)|[\d.]+%), transparent\),\s*transparent ([\d.]+%)/gu;
const fieldsOf = (text, what) => {
  const fields = [...text.matchAll(FIELD)].map(
    ([, w, h, x, y, color, mix, clearAt]) => ({
      color,
      mix,
      x: num(x),
      y: num(y),
      w: num(w),
      h: num(h),
      clearAt: num(clearAt),
    }),
  );
  if (fields.length !== (text.match(/radial-gradient\(/gu) ?? []).length)
    throw new Error(`hero-grounds: cannot read every stop of ${what}`);
  return fields;
};

export function heroGrounds(css = readUtilities()) {
  const aurora = block(css, "@utility surface-aurora");
  const mix = { light: {}, dark: {} };
  for (const [key, name] of [
    ["base", "--hero-base-mix"],
    ["a", "--hero-mix-a"],
    ["b", "--hero-mix-b"],
    ["c", "--hero-mix-c"],
  ]) {
    const values = perTheme(aurora, name);
    for (const theme of ["light", "dark"]) mix[theme][key] = num(values[theme]);
  }
  const fields = {};
  for (const field of fieldsOf(aurora, "surface-aurora"))
    fields[field.color.replace("hero-", "")] = field;
  for (const key of ["a", "b", "c"])
    if (!fields[key])
      throw new Error(`hero-grounds: surface-aurora has no hero-${key} field`);

  const [, baseField] = must(
    aurora,
    /background-color: color-mix\(\s*in oklab,\s*var\(--color-hero-([abc])\) var\(--hero-base-mix\),\s*var\(--color-surface\)/u,
    "the aurora's base",
  );

  const drift = [
    ...block(css, "@keyframes vs-hero-drift").matchAll(
      /((?:[\d.]+%,?\s*)+)\{\s*transform:\s*([^;]+);/gu,
    ),
  ].flatMap(([, stops, transform]) => {
    const move =
      transform === "none"
        ? { dx: 0, dy: 0, scale: 1 }
        : (([, dx, dy, scale]) => ({
            dx: num(dx),
            dy: num(dy),
            scale: Number(scale),
          }))(
            must(
              transform,
              /^translate\((-?[\d.]+%), (-?[\d.]+%)\) scale\(([\d.]+)\)$/u,
              "vs-hero-drift",
            ),
          );
    return stops.split(",").map((stop) => ({ at: num(stop.trim()), ...move }));
  });
  drift.sort((a, b) => a.at - b.at);
  if (drift.length < 3)
    throw new Error("hero-grounds: cannot read vs-hero-drift");

  const conic = block(css, "@utility surface-conic");
  const ring = perTheme(conic, "--hero-ring");
  const warm = perTheme(conic, "--hero-conic-warm");
  const [, baseColor, baseMix] = must(
    conic,
    /background-color: color-mix\(\s*in oklab,\s*var\(--color-([a-z-]+)\) ([\d.]+%),\s*var\(--color-surface\)/u,
    "the conic base",
  );
  const [, insetY, insetX] = must(
    conic,
    /&::after \{[^}]*?inset: -([\d.]+%) -([\d.]+%);/u,
    "the conic centre's inset",
  );
  const [, cx, cy, solidTo] = must(
    conic,
    /closest-side at ([\d.]+%) ([\d.]+%),\s*var\(--color-surface\) ([\d.]+%),\s*transparent 100%/u,
    "the conic centre",
  );
  const stops = [
    ...must(
      conic,
      /conic-gradient\(\s*in oklch,([^;]+)\);/u,
      "the conic ring",
    )[1].matchAll(/var\(--(?:color-)?([a-z-]+)\)/gu),
  ].map(([, name]) => name);
  // Where a mix leans is its worst case: the last hue named (dark's warm stop leans to red).
  const warmHue = (value) =>
    [...value.matchAll(/var\(--color-([a-z-]+)\)/gu)].at(-1)[1];

  // A wash's stops, each at what it lays per theme.
  const wash = (name) => {
    const utility = block(css, `@utility ${name}`);
    return fieldsOf(utility, name).map((field) => {
      const variable = /^var\((--[a-z-]+)\)$/u.exec(field.mix)?.[1];
      const lay = variable
        ? perTheme(utility, variable)
        : { light: field.mix, dark: field.mix };
      return { ...field, mix: { light: num(lay.light), dark: num(lay.dark) } };
    });
  };
  return {
    aurora: {
      base: baseField,
      mix,
      fields,
      overhang: num(
        must(aurora, /inset: -([\d.]+%);/u, "the aurora's overhang")[1],
      ),
      drift,
    },
    conic: {
      ring: { light: num(ring.light), dark: num(ring.dark) },
      base: { color: baseColor, mix: num(baseMix) },
      stops: Object.fromEntries(
        ["light", "dark"].map((theme) => [
          theme,
          stops.map((s) =>
            s === "hero-conic-warm" ? warmHue(warm[theme]) : s,
          ),
        ]),
      ),
      centre: {
        x: num(cx),
        y: num(cy),
        solidTo: num(solidTo),
        insetX: num(insetX),
        insetY: num(insetY),
      },
    },
    washes: {
      "surface-grain-soft": wash("surface-grain-soft"),
      "surface-mesh": wash("surface-mesh"),
      "surface-mesh-wash": wash("surface-mesh-wash"),
    },
  };
}
