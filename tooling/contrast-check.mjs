#!/usr/bin/env node
// Fail-closed WCAG contrast gate for the generated token theme (A11Y-1).
//
//   node tooling/contrast-check.mjs [theme.css] [--steps]   (--steps prints the measured ΔL table)
//   node tooling/contrast-check.mjs --self-test
//
// Runs AFTER `build-tokens.mjs` and asserts that every canonical foreground/background token pair
// clears WCAG 2.2 AA in BOTH themes. This is the compiled-CSS contrast gate the design contract
// requires — the unit a11y tests deliberately run without compiled CSS, so token contrast is gated
// HERE (and in CI via `pnpm build`) rather than left to a deferred VRT pass.
//
// REBUILT BY THE SHADCN RESET (Batch 1, 2026-09-18)
//   The old gate measured a token set that no longer exists: a three-rung surface ladder, a
//   22-entry alpha ladder, `<family>-subtle`/`-text`/`-border` for four chromatic families, and a
//   `brand` wash composited at three named alphas. All of it is gone. What is checked now is the
//   token contract this system actually ships:
//     * the neutral core's foreground/background pairs, including secondary ink on every neutral
//       surface a component can be mounted on;
//     * the four status families, which are written in shadcn's `destructive` shape — one fill, one
//       on-fill foreground — as page text AND as a fill under that foreground;
//     * the focus ring and the checked-control fill as non-text graphics (1.4.11);
//     * the 8 categorical chart hues and the 11-hue tag palette (ten hues and gray);
//     * the brand pair and the theme-invariant media chrome;
//     * the desktop glass inks, on the opaque fallback and on a modelled worst-case native backdrop;
//     * the surface steps (BRD-14 amended, 2026-12-15): every adjacent tone pair separates by an
//       OKLCH lightness step or by its edge, every state fill steps from every tone, and every ink
//       holds AA (non-text parts 3:1) on every tone and every fill over it, in all seven accents.
//
// WHAT THIS GATE DOES NOT CLAIM, stated so the absence is a decision rather than an oversight.
//   It gates the TOKEN CONTRACT, not every composition a component can build from it. Upstream's
//   soft status pattern — `bg-destructive/10 text-destructive` on the destructive Button, and the
//   same shape on Alert and Field — composites to 3.99:1 in light with shadcn's own red, below the
//   AA text floor. base-nova decides the on-fill ink and the fill-as-text rule, so that
//   composition ships as upstream wrote it; it is named in the Batch 1 report rather than
//   silently gated away, and no VegaStack token can be retuned to fix it because `destructive`
//   is adopted verbatim.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import {
  ACCENT_KEYS,
  accentIds,
  accentSelectors,
} from "../packages/design-tokens/accents.mjs";
import {
  heroGrounds,
  readUtilities,
} from "../packages/design-tokens/hero-grounds.mjs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * The washes under a comment's words, at rest and while its thread is open, as `markdown-view.tsx`
 * lays them: each one ground and its hover, and no other.
 */
function readAnnotation() {
  const source = readFileSync(
    new URL("../packages/ui/registry/ui/markdown-view.tsx", import.meta.url),
    "utf8",
  );
  const read = (name) => {
    const classes =
      new RegExp(`${name} =\\s*"([^"]*)"`, "u").exec(source)?.[1].split(" ") ??
      [];
    const washes = classes
      .filter((part) => part.includes("bg-"))
      .map((part) => /^(hover:)?bg-([a-z-]+)\/(\d+)$/u.exec(part));
    if (
      washes.length !== 2 ||
      !washes.every(Boolean) ||
      washes[0][1] ||
      !washes[1][1]
    )
      throw new Error(`contrast-check: cannot read ${name}`);
    return {
      classes,
      washes: washes.map(([, , color, mix]) => ({
        color,
        mix: Number(mix) / 100,
      })),
    };
  };
  const open = read("annotationActiveClassName");
  // Quiet ink and links can't be read on it: it must give every word the page's ink.
  if (
    !["text-foreground", "**:text-foreground"].every((part) =>
      open.classes.includes(part),
    )
  )
    throw new Error("contrast-check: cannot read annotationActiveClassName");
  return {
    rest: read("annotationHighlightClassName").washes,
    open: open.washes,
  };
}

/** The state fills under an empty filled chip's placeholder, as `record-chip.tsx` stacks them. */
function readFilledChip() {
  const source = readFileSync(
    new URL("../packages/ui/registry/ui/record-chip.tsx", import.meta.url),
    "utf8",
  );
  const classes = (name) =>
    new RegExp(`const ${name} =\\s*"([^"]*)"`, "u").exec(source)?.[1];
  const chip = classes("FILLED_CHIP");
  const trigger = classes("FILLED_TRIGGER");
  if (!chip || !trigger)
    throw new Error("contrast-check: cannot read FILLED_CHIP, FILLED_TRIGGER");
  const whole = `${chip} ${classes("FILLED_CHIP_WHOLE")}`.split(" ");
  const picker = `${trigger} ${classes("FILLED_TRIGGER_WHOLE")}`.split(" ");
  const fill = (state) =>
    whole
      .find((name) => name.includes(state) && name.includes(":bg-state-"))
      ?.split(":bg-")
      .at(-1) ?? "state-hover";
  // The picker is a ghost Button: it lays its own step unless the chip takes it off.
  const hoverOff = picker.some((name) => /^hover:.*bg-none$/u.test(name));
  const openOff = picker.includes("aria-expanded:bg-transparent");
  return {
    rest: ["state-hover"],
    hovered: [fill(":hover:"), ...(hoverOff ? [] : ["state-hover"])],
    open: [fill("aria-expanded=true"), ...(openOff ? [] : ["state-selected"])],
  };
}

const AA_NORMAL = 4.5; // WCAG 2.2 AA, normal text
const AA_NONTEXT = 3; // WCAG 1.4.11, non-text UI parts
const SWITCH_STATE_STEP = 5; // a switch's on fill against its off track (Phase 8 T3)
const STRENGTH_TRACK_FLOOR = 1.5; // R16: the empty signal bar, decoration that carries the scale
const DRAWER_HANDLE_FLOOR = 1.5; // OVL-33: the drawer grab handle, non-text decoration

// Every neutral surface a control or a piece of copy can be mounted on. `muted`, `accent` and
// `secondary` share one value in shadcn's neutral base, and they are all listed anyway: the gate
// must keep holding if a consumer retunes one of them away from the others.
const NEUTRAL_SURFACES = [
  "background",
  "card",
  "popover",
  // BRD-1 (Regent F32): the raised fill `surface-popup` gives an anchored popup or floating bar.
  "popover-raised",
  "muted",
  "accent",
  "secondary",
  "sidebar",
  // LAY-26: the rounded-card frame's grounds (the canvas under the rail and global bar, the page card,
  // the column inside it).
  "shell-canvas",
  "shell-card",
  "shell-column",
];

// Canonical (background, foreground) pairs. FAIL-CLOSED: every listed token must exist in both
// themes — a missing token is itself a failure.
const PAIRS = [
  ["background", "foreground"],
  ["card", "card-foreground"],
  ["popover", "popover-foreground"],
  ["primary", "primary-foreground"],
  ["ink", "ink-foreground"],
  ["secondary", "secondary-foreground"],
  ["muted", "muted-foreground"],
  ["accent", "accent-foreground"],
  ["sidebar", "sidebar-foreground"],
  ["sidebar-primary", "sidebar-primary-foreground"],
  ["sidebar-accent", "sidebar-accent-foreground"],
];

// The secondary-text workhorse carries real copy on every neutral surface, not just its own.
// `muted-foreground` on `muted` is why this repository darkens shadcn's `0.556` to neutral-500
// (`0.5`, darkened from 0.539 by COL-24 so it also holds AA on a selected or pressed row): upstream's value measures 4.34:1 there, under the AA floor this gate enforces.
const SECONDARY_INK_SURFACES = NEUTRAL_SURFACES;

// The four status families (COL-12). Each is one fill plus one on-fill foreground, exactly the
// shape shadcn gives `destructive`. The fill doubles as page text (`text-destructive` in upstream's
// Field and Alert), so it takes the AA text floor on the page surfaces, and the foreground takes it
// on the fill.
const STATUS_FAMILIES = ["destructive", "success", "warning", "info"];
const STATUS_TEXT_SURFACES = [
  "background",
  "card",
  "popover",
  "popover-raised",
];
// The tint alphas a status surface is actually painted at: `bg-<family>/10` at rest, `/20` on
// hover, `/30` pressed — upstream's own vocabulary, and what Alert, Badge, Toast and the soft
// Button wear. It is also the HOVER of every non-primary button inside a status Alert (API-29,
// 2026-09-25): `<family>-text` on `<family>/10` over `card`, gated here in light and dark. The ink on them is `<family>-text`, never the fill: the fill measured 3.98-4.35:1 on
// its own tint in the rendered axe lane (2026-09-18), which is why the `-text` role exists.
const STATUS_TINT_ALPHAS = [0.1, 0.2, 0.3];

// The surfaces navigation sits on: the module column, the canvas under the rail, the page card and
// the phone sheet.
const ACCENT_IDS = accentIds();
const NAV_SURFACES = [
  "shell-column",
  "shell-canvas",
  "shell-card",
  "card",
  "sidebar",
  "background",
];

// Non-text UI parts (1.4.11): the ring token (used by text-entry borders; ordinary controls use the no-ring tint) and `primary`, which carries switch/checkbox/radio/tab/slider selection.
const NONTEXT = ["ring", "primary"];
// Progress `tone` (API-41): a status fill on the bar's `state-tile` track is a non-text part too.
const TRACK_FILLS = ["warning", "destructive"];
// FOC-16: text entry darkens its BORDER to `input-focus` rather than painting an outline, because a raw
// text field cannot tell a mouse click from a Tab. FOC-10 gates that border, composited at the
// token's own alpha, at 3:1 on every neutral surface; FOC-14 holds the three steps in order.

// Markers only ever sit on resting surfaces — nobody draws a chart or a status dot on a hovered row.
const MARKERS = ["brand", "chart-single"];
const MARKER_SURFACES = [
  "background",
  "card",
  "popover",
  "popover-raised",
  "muted",
  "sidebar",
];

// `brand` is a MARKER value: the cta Button painted its label in `text-brand` over its own wash and
// measured 3.41:1 in light, a live WCAG 1.4.3 failure on the public docs site (audit 2026-09-09,
// HIGH-2). Brand TEXT reads through `brand-text`, which takes the AA floor on every neutral surface.
const BRAND_TEXT_SURFACES = NEUTRAL_SURFACES;

// Charts and tags are categorical colour, not status or action colour. Their strokes, dots and
// swatches still communicate data, so every palette member must clear the non-text floor on the
// neutral surfaces ChartContainer and Card actually use. This does not claim pairwise hue
// distinguishability: charts retain labels, legends and `accessibilityLayer` as the non-colour cue
// 1.4.1 requires.
// `chart-muted` (the comparison period's dashed line) and `chart-unknown` (a value with no basis) draw
// data too, so they take the same floor. The sequential and diverging steps are fills whose value is
// always in a tooltip and the table view; their faint steps are deliberately below it.
const CHART_TOKENS = [
  ...Array.from({ length: 8 }, (_, i) => `chart-${i + 1}`),
  "chart-muted",
  "chart-unknown",
];
// A pipeline stage's own ordered hues (`stageColor`'s palette, R17; coordinator 16-12-2026: stage
// colours clearly distinct, decoupled from the chart series). A stage's track, dot and glyph draw
// in them, so each takes the same non-text floor on the same surfaces; their pairwise distinctness
// is `stage-color.test.ts`.
const STAGE_TOKENS = [
  ...Array.from({ length: 6 }, (_, i) => `stage-${i + 1}`),
  // A won stage's green (coordinator 16-12-2026: Won takes the success green; COL-27's ink stays
  // for check marks).
  "stage-won",
];
// `surface` too (R17, 15-12-2026): a deal card's stage track and a person card sit on the surface
// step, and a stage's colour there is a stage, chart or tag hue (`stageColor`).
const CATEGORICAL_SURFACES = ["background", "card", "muted", "surface"];
const TAG_HUES = [
  "blue",
  "cyan",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "magenta",
  "purple",
  "gray",
];
// The tag set's distinctness floor (the closest pairs today: light lime–green 0.069, dark
// orange–red 0.070) and the olive/khaki band a tag base may not sit in at low chroma.
const TAG_DELTA_E_MIN = 0.065;
const OLIVE_BAND = [90, 125];
// DS-2.4: the file tile kinds (contract §1.5).
const FILE_KINDS = [
  "sheet",
  "pdf",
  "doc",
  "slides",
  "image",
  "audio",
  "video",
  "archive",
  "code",
  "other",
  "page",
  "table",
  "link",
  "folder",
  "skill",
];
// Text on a wash wears the page's own inks, not the hero's: a patterned `Card`'s muted line and link.
const WASH_INKS = ["muted-foreground", "brand-text"];
const OLIVE_MIN_CHROMA = 0.16;

// Theme-invariant media chrome: the off-white ink over the two scrims, measured against the WORST
// backdrop a scrim can sit on (the light page — a scrim over a bright frame is the weakest case;
// over dark video it only improves). BOTH scrims are gated at AA TEXT, because `media-foreground`
// is documented as the ink for "every icon, LABEL and track", so the soft scrim carries text in
// practice (a timestamp or title over a video's gradient).
const MEDIA_CASES = [
  ["media-scrim-strong", AA_NORMAL, "pill text"],
  ["media-scrim", AA_NORMAL, "overlay icons AND labels"],
];

// Desktop glass (operator 2026-11-14). `surface-glass` is transparent over a NATIVE glass backing
// (NSGlassEffectView "regular", vibrancy, Windows acrylic), so its text sits on whatever the system
// material shows, and on `popover` when the surface falls back to opaque (no native glass, Reduce
// Transparency, Increase Contrast). Both inks are gated at AA text on both.
//
// The native material is not a token, so the worst case is MODELLED: the regular material keeps at
// least GLASS_VEIL_FLOOR of its own appearance tint (the theme's `popover`) in front of the content
// behind the window, and the hostile content is the opposite extreme — black behind light glass,
// white behind dark glass. 0.7 is the model's assumption, not an Apple-published figure; the desktop
// device session checks it on macOS 26/27 and Windows 11 (liquid-glass report § 6). Retuning it is a
// change to this gate, made in the open, not a token edit.
const GLASS_VEIL_FLOOR = 0.7;
const GLASS_INKS = ["glass-ink", "glass-ink-muted"];
const GLASS_HOSTILE_CONTENT = {
  light: [0, 0, 0], // black content behind light glass
  dark: [1, 0, 0], // white content behind dark glass
};

// ── Surface steps (BRD-14, amended 2026-12-15) ──────────────────────────────────────────────────
// Regent operator, 15-12-2026: "when you're going for borderless … the foreground and background
// colour, it shouldn't just get mixed … some things might look fine in the design system, but when
// you integrate it into the app … it doesn't add up." Contrast alone cannot see that: two grounds can
// both carry AA text and still melt into each other. So every adjacent pair of tones is measured as a
// step in OKLCH lightness (ΔL), the perceptual axis, and every pair must separate by rule.
//
// THE NUMBERS (from the measured table, `--steps` prints it):
//   * TONE_STEP_MIN 0.03 — a resting surface separates from its parent by tone ALONE only at this
//     step. The smallest step the system already relies on being seen is the hover fill (COL-24,
//     measured 0.034–0.045 over every tone); a whole surface sits just under it, so a hovered row
//     still reads as a change on it. Dark's page-to-card step (0.033) clears it; light's (0.018) does
//     not, and cannot: a light `surface` past 0.979 drops shadcn's verbatim `destructive` as text,
//     every status `-text` on its 30% tint and secondary ink on the pressed row under AA (measured).
//   * EDGE_STEP_MIN 0.025 — below that tonal step the pair leans on an edge, by rule rather than
//     taste: a resting surface draws `surface-edge` (base.css, through `data-surface`), the frame and
//     every floating surface draw the `border` hairline under their shadow. The edge's 1px line,
//     composited over the surface it bounds, must step at least this far from BOTH sides — the
//     parent it sits on and its own fill — so it is a seen boundary and not a smudge.
//   * EDGE_MAX — the resting edge must stay LIGHTER than the hairline (a smaller step from its own
//     fill than `border` makes): it delimits a surface, it never reads as a border.
//   * STATE_STEP_MIN 0.03 — hover, selected, pressed, the inner tile, focus and the nav selection
//     each step from every tone they paint over, and hover < selected < pressed on each.
const TONE_STEP_MIN = 0.03;
const EDGE_STEP_MIN = 0.025;
const STATE_STEP_MIN = 0.03;
// COL-32 (R12/R14): the presence glow is a faint halo, never a fill, but it must be seen: laid over
// every tone the phone app draws it on, it moves the colour by at least this OKLab
// distance (ΔE_ok).
const GLOW_STEP_MIN = 0.02;
// The tones a person sees a surface on. `surface-nested` is not a token: a nested surface (the
// second and last level, `data-surface="nested"`) paints `raised`.
const SURFACE_TONES = [
  "canvas",
  "surface",
  "raised",
  "popover-raised",
  "shell-canvas",
  "shell-column",
];
// [parent, child, edge] — `edge` is what carries the pair below TONE_STEP_MIN:
//   "surface-edge" a resting surface's own edge (`data-surface`), "border" the hairline the frame and
//   floating surfaces draw, null nothing (the pair must separate by tone alone).
const SURFACE_PAIRS = [
  ["canvas", "surface", "surface-edge"], // a resting card, panel or section on the page
  // The docked record panel is not a pair: it keeps the page's ground (COL-26, 16-12-2026).
  ["surface", "raised", "surface-edge"], // a nested surface (level 2) inside a card
  ["shell-column", "surface", "surface-edge"], // a card in the module column
  ["canvas", "raised", "border"], // a dialog, sheet or drawer over the page (+ scrim, shadow)
  ["surface", "popover-raised", "border"], // a menu or popover over a card
  ["raised", "popover-raised", "border"], // a popup over a dialog (BRD-1, F32)
  ["shell-canvas", "shell-column", "border"], // the frame: canvas to the card's column
  ["shell-column", "shell-card", "border"], // the column to the page (the column's divider)
  ["shell-canvas", "shell-card", "border"], // the canvas to the page card (its 1px border)
];
// The fills that paint over a tone. `nav-selected` is re-pointed by every accent, so the accent
// pass measures it again.
const STATE_FILLS = [
  "state-hover",
  "state-selected",
  "state-pressed",
  "state-tile",
  "state-focus",
  "nav-selected",
];
// Inks that carry text on any tone and any fill over it (AA), and the non-text parts (3:1).
const SURFACE_TEXT_INKS = [
  "foreground",
  "muted-foreground",
  // MOT-19: the brightest point of the live-words sweep is read as text, so it is gated as one.
  "shimmer-highlight",
  "destructive-text",
  "success-text",
  "warning-text",
  "info-text",
  "brand-text",
  "primary-text",
  "link",
];
const SURFACE_NONTEXT_INKS = ["control-boundary", "unread", "presence"];

// ── colour maths ────────────────────────────────────────────────────────────────────────────────

function oklchToLinearSrgb(L, C, H) {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const clamp = (x) => Math.max(0, Math.min(1, x));
const relLum = ([r, g, b]) =>
  0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(b);
function contrast(fg, bg) {
  const a = relLum(oklchToLinearSrgb(...fg)) + 0.05;
  const b = relLum(oklchToLinearSrgb(...bg)) + 0.05;
  return Math.max(a, b) / Math.min(a, b);
}
// Alpha compositing the way the browser paints a translucent colour over an opaque backdrop:
// blending happens in gamma-encoded sRGB. Returns the composite as LINEAR sRGB.
const lin2gam = (x) =>
  x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(clamp(x), 1 / 2.4) - 0.055;
const gam2lin = (x) =>
  x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
function compositeLinear(fgOklch, alpha, bgOklch) {
  const fg = oklchToLinearSrgb(...fgOklch)
    .map(clamp)
    .map(lin2gam);
  const bg = oklchToLinearSrgb(...bgOklch)
    .map(clamp)
    .map(lin2gam);
  return fg.map((c, i) => gam2lin(alpha * c + (1 - alpha) * bg[i]));
}
/** `compositeLinear` over a ground that is already a composite (linear sRGB). */
function compositeOver(fgOklch, alpha, groundLin) {
  const fg = oklchToLinearSrgb(...fgOklch)
    .map(clamp)
    .map(lin2gam);
  return fg.map((c, i) =>
    gam2lin(alpha * c + (1 - alpha) * lin2gam(groundLin[i])),
  );
}
/** CSS `color-mix(in oklab, a t, b)`, as linear sRGB. */
function mixOklab(a, t, b) {
  const lab = ([L, C, H]) => {
    const h = (H * Math.PI) / 180;
    return [L, C * Math.cos(h), C * Math.sin(h)];
  };
  const [x, y] = [lab(a), lab(b)];
  const [L, A, B] = x.map((v, i) => v * t + y[i] * (1 - t));
  return oklchToLinearSrgb(
    L,
    Math.hypot(A, B),
    (Math.atan2(B, A) * 180) / Math.PI,
  ).map(clamp);
}

// The hero grounds as utilities.css draws them (`heroGrounds` reads its numbers), sampled over the
// card and the whole loop: the fields overlap and drift, each layer on its own clock, so no single stop
// is the worst case and every pairing counts.
const driftPoints = (drift) =>
  drift.slice(1).flatMap((to, i) =>
    [0, 1 / 3, 2 / 3].map((k) =>
      ["dx", "dy", "scale"].map((axis) => {
        const from = drift[i][axis];
        return from + (to[axis] - from) * k;
      }),
    ),
  );
const gridOf = (n, m) =>
  Array.from({ length: (n + 1) * (m + 1) }, (_, i) => [
    (i % (n + 1)) / n,
    Math.floor(i / (n + 1)) / m,
  ]);
function auroraGrounds(
  vars,
  tone,
  { base: baseField, mix, fields, overhang, drift },
  theme,
) {
  const hues = toneFields(vars, tone);
  const color = (f) => hues[f];
  const base = mixOklab(color(baseField), mix[theme].base, vars.surface);
  const size = 1 + 2 * overhang;
  // How strongly a field shows at a point of the card, its layer drifted by [dx, dy, scale].
  const lay = (f, [x, y], [dx, dy, scale]) => {
    const field = fields[f];
    const u = ((x + overhang) / size - 0.5 - dx) / scale + 0.5;
    const v = ((y + overhang) / size - 0.5 - dy) / scale + 0.5;
    const d = Math.hypot((u - field.x) / field.w, (v - field.y) / field.h);
    return mix[theme][f] * Math.max(0, 1 - d / field.clearAt);
  };
  const points = driftPoints(drift);
  return gridOf(12, 6).flatMap((point) =>
    points.flatMap((first) =>
      points.map((second) => {
        const c = compositeOver(color("c"), lay("c", point, first), base);
        const a = compositeOver(color("a"), lay("a", point, first), c);
        return compositeOver(color("b"), lay("b", point, second), a);
      }),
    ),
  );
}
function conicGrounds(vars, { ring, base, stops, centre }, theme) {
  const ground = mixOklab(vars[base.color], base.mix, vars.surface);
  // The calm centre's ellipse, on the card: `closest-side` of a box that overhangs it.
  const wide = 1 + 2 * centre.insetX;
  const tall = 1 + 2 * centre.insetY;
  const [cx, cy] = [
    centre.x * wide - centre.insetX,
    centre.y * tall - centre.insetY,
  ];
  const [rx, ry] = [
    Math.min(centre.x, 1 - centre.x) * wide,
    Math.min(centre.y, 1 - centre.y) * tall,
  ];
  return [...new Set(stops[theme])].flatMap((stop) =>
    gridOf(12, 6).map(([x, y]) => {
      const lit = compositeOver(vars[stop], ring[theme], ground);
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      const calm = Math.min(1, Math.max(0, (1 - d) / (1 - centre.solidTo)));
      return compositeOver(vars.surface, calm, lit);
    }),
  );
}
// The still grounds (tokens/grounds.json, the file the CSS and the Dart are written from). A page may
// move a ground's pools, so nothing is sampled: every layer is stacked at full strength, the dot under a
// letter included, and a ground that reads there reads everywhere. A tone is `accent`, `lilac` or
// `warm`, or a tag hue, which paints all three fields.
const STILL_GROUNDS = Object.entries(
  JSON.parse(
    readFileSync(
      new URL("../packages/design-tokens/tokens/grounds.json", import.meta.url),
      "utf8",
    ),
  ),
).filter(([name]) => !name.startsWith("$"));
const toneFields = (vars, tone) =>
  Object.fromEntries(
    ["a", "b", "c"].map((f) => [f, vars[`${tone}-${f}`] ?? vars[tone]]),
  );
const GROUND_TONES = [
  "hero",
  "hero-lilac",
  "hero-warm",
  // The hues a page takes (`HeroSurfaceTone`): lime can't carry the muted ink on the dark aurora, and
  // grey is no colour. A cover takes them all, because no text sits on it.
  ...TAG_HUES.filter((hue) => hue !== "lime" && hue !== "gray").map(
    (hue) => `tag-${hue}`,
  ),
];
function stillGrounds(theme, vars, ground, tone) {
  const fields = toneFields(vars, tone);
  const base = mixOklab(
    fields[ground.base.field],
    ground.base[theme] / 100,
    vars.surface,
  );
  const layers = [
    ...[...ground.washes].reverse(),
    ...(ground.dots ? [ground.dots] : []),
  ];
  // Each step of the stack is a ground of its own: a lone pool, two that meet, a dot on both.
  return layers.reduce(
    (grounds, layer) => [
      ...grounds,
      compositeOver(
        fields[layer.field],
        layer[theme] / 100,
        grounds[grounds.length - 1],
      ),
    ],
    [base],
  );
}
/** A ground laid over a card's own fill. Its pools stay where they are, so it is sampled as drawn. */
function cardGrounds(theme, vars, ground, under) {
  const fields = toneFields(vars, "hero");
  const base = compositeOver(
    fields[ground.base.field],
    ground.base[theme] / 100,
    under,
  );
  return gridOf(24, 24).map(([x, y]) =>
    [...ground.washes].reverse().reduce((below, w) => {
      const d = Math.hypot((x * 100 - w.x) / w.w, (y * 100 - w.y) / w.h);
      const lay = (w[theme] / 100) * Math.max(0, 1 - d / (ground.clear / 100));
      return compositeOver(fields[w.field], lay, below);
    }, base),
  );
}
const groundsOf = (hero, theme, vars) => [
  ...GROUND_TONES.map((tone) => [
    `the ${tone} aurora`,
    auroraGrounds(vars, tone, hero.aurora, theme),
  ]),
  ["the conic ring", conicGrounds(vars, hero.conic, theme)],
  ...STILL_GROUNDS.filter(([, ground]) => ground.text === "hero").flatMap(
    ([name, ground]) =>
      GROUND_TONES.map((tone) => [
        `the ${name} ground in ${tone}`,
        stillGrounds(theme, vars, ground, tone),
      ]),
  ),
];

// Phone chrome (R2): the drawer, the tab bar, floating search and the capsules on `glass-*`. The blur
// averages what is under the glass, so the worst it can show is one flat colour: white, black, every
// corner of what a photo can hold, and every tag hue, each saturated by `glass-saturate` first.
// The light glass wears a highlight that only lightens it, so it is left out.
const SRGB_CORNERS = [0, 1].flatMap((r) =>
  [0, 1].flatMap((g) => [0, 1].map((b) => [r, g, b])),
);
/** CSS `saturate(n)` on gamma-encoded sRGB, clamped, as linear sRGB. */
function saturateLin(lin, n) {
  const [r, g, b] = lin.map(clamp).map(lin2gam);
  return [
    (0.213 + 0.787 * n) * r + (0.715 - 0.715 * n) * g + (0.072 - 0.072 * n) * b,
    (0.213 - 0.213 * n) * r + (0.715 + 0.285 * n) * g + (0.072 - 0.072 * n) * b,
    (0.213 - 0.213 * n) * r + (0.715 - 0.715 * n) * g + (0.072 + 0.928 * n) * b,
  ].map((c) => gam2lin(clamp(c)));
}
/** `tabbar-veil` at the tabs' top edge, where it is thinnest: the page's colour, and its own saturate. */
const TABBAR_VEIL = (() => {
  const css = readFileSync(
    new URL("../packages/design-tokens/src/utilities.css", import.meta.url),
    "utf8",
  );
  const block = /@utility tabbar-veil \{[\s\S]*?\n\}/.exec(css)?.[0] ?? "";
  const alphas = [...block.matchAll(/var\(--background\) (\d+)%/g)].map(
    (m) => Number(m[1]) / 100,
  );
  return {
    alpha: alphas.length ? Math.min(...alphas) : 0,
    saturate: Number(/saturate\(([\d.]+)\)/.exec(block)?.[1] ?? 0),
  };
})();
/** The clear glass (`chrome-clear`): how much of the popover's colour it lays over the page. */
const CLEAR_GLASS =
  Number(
    /@utility chrome-clear \{\s*--glass-fill: color-mix\(in srgb, var\(--popover\) (\d+)%/.exec(
      readFileSync(
        new URL("../packages/design-tokens/src/utilities.css", import.meta.url),
        "utf8",
      ),
    )?.[1],
  ) / 100;
const chromeContent = (vars) => [
  ...SRGB_CORNERS.map((corner) => [`rgb(${corner.join(" ")})`, corner]),
  ...TAG_HUES.map((hue) => [`tag-${hue}`, solidLin(vars[`tag-${hue}`])]),
];
function contrastCompositeBg(fgOklch, compositeLin) {
  const a = relLum(oklchToLinearSrgb(...fgOklch)) + 0.05;
  const b = relLum(compositeLin) + 0.05;
  return Math.max(a, b) / Math.min(a, b);
}

// OKLab lightness of a linear-sRGB colour (clipped to the gamut the screen shows).
function oklabL(lin) {
  const [r, g, b] = lin.map(clamp);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
}
/** OKLab [L, a, b] of a linear sRGB colour (clamped). */
function oklab(lin) {
  const [r, g, b] = lin.map(clamp);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
const solidLin = (color) => oklchToLinearSrgb(color[0], color[1], color[2]);
// A token laid over a ground (linear sRGB in, linear sRGB out), at the token's own alpha.
function overLin(token, groundLin) {
  const fg = solidLin(token).map(clamp).map(lin2gam);
  const bg = groundLin.map(clamp).map(lin2gam);
  const a = token[3] ?? 1;
  return fg.map((c, i) => gam2lin(a * c + (1 - a) * bg[i]));
}
const ratioLin = (a, b) => {
  const x = relLum(a) + 0.05;
  const y = relLum(b) + 0.05;
  return Math.max(x, y) / Math.min(x, y);
};

/**
 * The surface-step gate (BRD-14 amended) over one resolved set of values — a theme, or a theme with
 * an accent over it. Returns the measured rows so `--steps` can print them; misses go to `fail`.
 */
function surfaceSteps(theme, vars, fail, count) {
  const rows = { pairs: [], fills: [] };
  const missing = [
    ...SURFACE_TONES,
    ...STATE_FILLS,
    ...SURFACE_TEXT_INKS,
    ...SURFACE_NONTEXT_INKS,
    "surface-edge",
    "border",
  ].filter((name) => !vars[name]);
  for (const name of missing)
    fail(`${theme}: ${name} is missing (the surface-step gate) — fail-closed`);
  if (missing.length) return rows;
  const L = (name) => oklabL(solidLin(vars[name]));

  // 1. Adjacent tones: a tonal step, or an edge that steps from both sides.
  for (const [parent, child, edge] of SURFACE_PAIRS) {
    count();
    const tone = Math.abs(L(child) - L(parent));
    let line = null;
    if (edge) {
      const lineLin = overLin(vars[edge], solidLin(vars[child]));
      line = {
        parent: Math.abs(oklabL(lineLin) - L(parent)),
        own: Math.abs(oklabL(lineLin) - L(child)),
      };
    }
    rows.pairs.push({ parent, child, tone, edge, line });
    if (tone >= TONE_STEP_MIN) continue;
    if (!edge) {
      fail(
        `${theme}: ${parent} → ${child} steps ΔL ${tone.toFixed(3)} with no edge (needs ${TONE_STEP_MIN} by tone, or an edge)`,
      );
      continue;
    }
    if (Math.min(line.parent, line.own) < EDGE_STEP_MIN)
      fail(
        `${theme}: ${parent} → ${child} steps ΔL ${tone.toFixed(3)} and its ${edge} line steps only ${line.parent.toFixed(3)} from ${parent} / ${line.own.toFixed(3)} from ${child} (needs ${EDGE_STEP_MIN} from both)`,
      );
  }
  // The resting edge is lighter than the hairline on every resting ground: it delimits, it is not a border.
  for (const ground of ["surface", "raised"]) {
    count();
    const own = solidLin(vars[ground]);
    const edgeStep = Math.abs(
      oklabL(overLin(vars["surface-edge"], own)) - oklabL(own),
    );
    const hairStep = Math.abs(oklabL(overLin(vars.border, own)) - oklabL(own));
    if (!(edgeStep < hairStep))
      fail(
        `${theme}: surface-edge on ${ground} steps ΔL ${edgeStep.toFixed(3)}, not lighter than the border hairline (${hairStep.toFixed(3)}) — a resting surface's edge must never read as a border`,
      );
  }

  // 1b. COL-32: the presence glow is visible (non-text) on the tones it rests on.
  if (vars["presence-glow"])
    for (const tone of ["canvas", "surface", "raised"]) {
      count();
      const ground = solidLin(vars[tone]);
      const [l1, a1, b1] = oklab(ground);
      const [l2, a2, b2] = oklab(overLin(vars["presence-glow"], ground));
      const dE = Math.hypot(l2 - l1, a2 - a1, b2 - b1);
      if (dE < GLOW_STEP_MIN)
        fail(
          `${theme}: presence-glow over ${tone} moves ΔE_ok ${dE.toFixed(3)} (needs ${GLOW_STEP_MIN}; the glow would not show)`,
        );
    }

  // 2. State fills over each tone: a step from the tone, and hover < selected < pressed.
  for (const tone of SURFACE_TONES) {
    const ground = solidLin(vars[tone]);
    const step = Object.fromEntries(
      STATE_FILLS.map((fill) => [
        fill,
        Math.abs(oklabL(overLin(vars[fill], ground)) - L(tone)),
      ]),
    );
    rows.fills.push({ tone, step });
    for (const fill of STATE_FILLS) {
      count();
      if (step[fill] < STATE_STEP_MIN)
        fail(
          `${theme}: ${fill} over ${tone} steps ΔL ${step[fill].toFixed(3)} (needs ${STATE_STEP_MIN})`,
        );
    }
    count();
    if (!(
      step["state-hover"] < step["state-selected"] &&
      step["state-selected"] < step["state-pressed"]
    ))
      fail(
        `${theme}: state steps over ${tone} are out of order (hover ${step["state-hover"].toFixed(3)}, selected ${step["state-selected"].toFixed(3)}, pressed ${step["state-pressed"].toFixed(3)})`,
      );

    // 3. Inks on the tone and on every fill composited over it. The pressed step lasts one click,
    //    and the window canvas is a `muted`-lightness ground; COL-24 already exempts that frame.
    const grounds = [
      ["rest", ground],
      ...STATE_FILLS.filter((fill) => fill !== "nav-selected")
        .filter(
          (fill) => !(fill === "state-pressed" && tone === "shell-canvas"),
        )
        .map((fill) => [fill, overLin(vars[fill], ground)]),
    ];
    for (const [fillName, lin] of grounds) {
      const where = fillName === "rest" ? tone : `${fillName} over ${tone}`;
      for (const ink of SURFACE_TEXT_INKS) {
        count();
        const ratio = ratioLin(solidLin(vars[ink]), lin);
        if (ratio < AA_NORMAL)
          fail(
            `${theme}: ${ink} on ${where} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
          );
      }
      for (const part of SURFACE_NONTEXT_INKS) {
        count();
        const ratio = ratioLin(overLin(vars[part], lin), lin);
        if (ratio < AA_NONTEXT)
          fail(
            `${theme}: ${part} on ${where} = ${ratio.toFixed(2)}:1 (needs ${AA_NONTEXT}:1)`,
          );
      }
    }
    // The nav selection carries its own label and icon.
    const nav = overLin(vars["nav-selected"], ground);
    for (const [ink, floor] of [
      ["nav-selected-foreground", AA_NORMAL],
      ["nav-selected-icon", AA_NORMAL],
    ]) {
      if (!vars[ink]) continue;
      count();
      const ratio = ratioLin(solidLin(vars[ink]), nav);
      if (ratio < floor)
        fail(
          `${theme}: ${ink} on nav-selected over ${tone} = ${ratio.toFixed(2)}:1 (needs ${floor}:1)`,
        );
    }
  }
  return rows;
}

export function parseBlock(css, selector) {
  const re = new RegExp(selector.replace(".", "\\.") + "\\s*\\{([^}]*)\\}");
  const m = css.match(re);
  const out = {};
  if (m) {
    for (const declaration of m[1].matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) {
      const [, name, value] = declaration;
      if (!value.trim().startsWith("oklch(")) continue;
      const color = value
        .trim()
        .match(
          /^oklch\(\s*([+-]?(?:\d+\.?\d*|\.\d+))\s+([+-]?(?:\d+\.?\d*|\.\d+))\s+([+-]?(?:\d+\.?\d*|\.\d+))(?:\s*\/\s*([+-]?(?:\d+\.?\d*|\.\d+)))?\s*\)$/,
        );
      if (!color) {
        throw new Error(
          `${selector}: cannot parse generated OKLCH token --${name}: ${value}`,
        );
      }
      const [, L, C, H, alpha = "1"] = color;
      const parsed = [L, C, H, alpha].map(Number);
      if (!parsed.every(Number.isFinite)) {
        throw new Error(
          `${selector}: non-finite OKLCH token --${name}: ${value}`,
        );
      }
      if (
        parsed[0] < 0 ||
        parsed[0] > 1 ||
        parsed[1] < 0 ||
        parsed[3] < 0 ||
        parsed[3] > 1
      ) {
        throw new Error(
          `${selector}: invalid OKLCH components in --${name}: ${value}`,
        );
      }
      // Keep the alpha as a 4th element: solid checks spread only L/C/H, the alpha-composite
      // checks (the dark hairline, the media scrims) read it explicitly.
      out[name] = parsed;
    }
  }
  return out;
}

/**
 * The whole gate as a pure function of one theme.css string.
 * Returns `{ failures, checked, clipped }` — never throws on a contrast miss, so `--self-test` can
 * observe the misses it deliberately creates.
 */
export function checkTheme(
  css,
  {
    utilities = readUtilities(),
    annotation = readAnnotation(),
    chip = readFilledChip(),
    still = STILL_GROUNDS,
  } = {},
) {
  const hero = heroGrounds(utilities);
  const light = parseBlock(css, ":root");
  const darkRaw = parseBlock(css, ".dark");
  // `.dark` carries only theme-VARYING overrides; anything it omits inherits `:root` through the
  // cascade. Resolve dark the way the browser does, so every pair is checked against the values
  // that actually render.
  const themes = { light, dark: { ...light, ...darkRaw } };

  const failures = [];
  let checked = 0;
  const fail = (msg) => failures.push(msg);
  const count = () => checked++;
  const steps = {};

  const need = (theme, vars, name, why) => {
    if (!vars[name]) {
      fail(`${theme}: ${name} is missing (${why}) — fail-closed`);
      return null;
    }
    return vars[name];
  };
  const gate = (theme, ink, surface, floor, label) => {
    checked++;
    const ratio = contrast(ink, surface);
    if (ratio < floor)
      fail(`${theme}: ${label} = ${ratio.toFixed(2)}:1 (needs ${floor}:1)`);
  };

  // WCAG 2.1 is evaluated in sRGB. Surface every valid OKLCH value whose conversion is clipped.
  const clipped = new Map();
  for (const [theme, vars] of Object.entries(themes)) {
    for (const [name, color] of Object.entries(vars)) {
      const channels = oklchToLinearSrgb(...color);
      if (!channels.every(Number.isFinite)) {
        fail(
          `${theme}: --${name} converts to non-finite linear-sRGB channels — fail-closed`,
        );
        continue;
      }
      const excursion = Math.max(
        0,
        ...channels.map((c) => -c),
        ...channels.map((c) => c - 1),
      );
      if (excursion > 1e-7) {
        const key = `${name}=${color.join(" ")}`;
        const previous = clipped.get(key);
        clipped.set(key, {
          excursion: Math.max(previous?.excursion ?? 0, excursion),
          themes: new Set([...(previous?.themes ?? []), theme]),
        });
      }
    }
  }

  for (const [theme, vars] of Object.entries(themes)) {
    // 1. The neutral core's canonical pairs.
    for (const [bg, fg] of PAIRS) {
      const surface = need(theme, vars, bg, `the ${fg}/${bg} pair`);
      const ink = need(theme, vars, fg, `the ${fg}/${bg} pair`);
      if (surface && ink)
        gate(theme, ink, surface, AA_NORMAL, `${fg} on ${bg}`);
    }

    // 2. Secondary ink on every neutral surface, and body ink on the tinted ones.
    for (const inkName of ["muted-foreground", "foreground"]) {
      const ink = need(theme, vars, inkName, "the neutral ink sweep");
      if (!ink) continue;
      for (const name of SECONDARY_INK_SURFACES) {
        const surface = need(theme, vars, name, `${inkName} on ${name}`);
        if (surface)
          gate(theme, ink, surface, AA_NORMAL, `${inkName} on ${name}`);
      }
    }

    // 2b. MOT-19: the live-words sweep (`shimmer-live`) mixes `muted-foreground` and
    //     `shimmer-highlight` in OKLCH. Every point of the sweep — both ends and nine steps between —
    //     holds AA on every neutral surface, so the words never dip below the floor mid-pass.
    {
      const base = need(theme, vars, "muted-foreground", "the MOT-19 sweep");
      const peak = need(theme, vars, "shimmer-highlight", "the MOT-19 sweep");
      if (base && peak)
        for (let step = 0; step <= 10; step++) {
          const t = step / 10;
          const ink = base.map((v, i) =>
            i === 2 ? v : v + ((peak[i] ?? 1) - v) * t,
          );
          for (const name of NEUTRAL_SURFACES) {
            const surface = need(theme, vars, name, "the MOT-19 sweep");
            if (surface)
              gate(
                theme,
                ink,
                surface,
                AA_NORMAL,
                `shimmer-live sweep at ${Math.round(t * 100)}% on ${name}`,
              );
          }
        }
    }

    // 3. Status families: fill as page text, foreground on the fill.
    for (const family of STATUS_FAMILIES) {
      const fill = need(theme, vars, family, "a status family fill");
      const ink = need(
        theme,
        vars,
        `${family}-foreground`,
        "a status family foreground",
      );
      if (!fill || !ink) continue;
      for (const name of STATUS_TEXT_SURFACES) {
        const surface = need(theme, vars, name, `${family} as text`);
        if (surface)
          gate(theme, fill, surface, AA_NORMAL, `${family} as text on ${name}`);
      }
      gate(theme, ink, fill, AA_NORMAL, `${family}-foreground on ${family}`);

      // …and the page-readable ink, on the page AND on every tint the family paints.
      const text = need(theme, vars, `${family}-text`, "a status family ink");
      if (!text) continue;
      for (const name of STATUS_TEXT_SURFACES) {
        const surface = need(theme, vars, name, `${family}-text`);
        if (!surface) continue;
        gate(theme, text, surface, AA_NORMAL, `${family}-text on ${name}`);
        for (const alpha of STATUS_TINT_ALPHAS) {
          checked++;
          const ratio = contrastCompositeBg(
            text,
            compositeLinear(fill, alpha, surface),
          );
          if (ratio < AA_NORMAL) {
            fail(
              `${theme}: ${family}-text on ${family}@${Math.round(alpha * 100)}% over ${name} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
            );
          }
        }
      }
    }

    // 3b. COL-24 — the interaction state layers. A row's text sits on its hover, selected and
    //     pressed step, not only on its rest ground, so both inks must hold AA on each step over
    //     every neutral surface. This is what moved light `muted-foreground` to 0.50.
    for (const layer of ["state-hover", "state-selected", "state-pressed"]) {
      const fill = need(theme, vars, layer, "an interaction state layer");
      if (!fill) continue;
      for (const name of NEUTRAL_SURFACES) {
        // The pressed step lasts one click. Over a `muted`-family well it lands at 4.44:1 for
        // secondary text — a transient frame, not reading text — so it is gated on the surfaces
        // rows live on (page, card, popover, sidebar) and the resting steps are gated everywhere. The
        // frame's canvas (LAY-26) is a `muted`-lightness ground under the rail: the same 4.44:1 click.
        if (
          layer === "state-pressed" &&
          ["muted", "accent", "secondary", "shell-canvas"].includes(name)
        )
          continue;
        const surface = need(theme, vars, name, layer);
        if (!surface) continue;
        for (const inkName of [
          "foreground",
          "muted-foreground",
          "shimmer-highlight",
        ]) {
          const ink = need(theme, vars, inkName, layer);
          if (!ink) continue;
          checked++;
          const ratio = contrastCompositeBg(
            ink,
            compositeLinear(fill, fill[3] ?? 1, surface),
          );
          if (ratio < AA_NORMAL) {
            fail(
              `${theme}: ${inkName} on ${layer} over ${name} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
            );
          }
        }
      }
    }

    // 3c. THE FILLED CHIP: its rest fill is already a state step, so a second step on top is two layers,
    //     and the placeholder's muted ink reads through both. Gated as `record-chip.tsx` stacks them
    //     (one layer each today; hover and selected together are 4.33:1 on a card).
    for (const [state, layers] of Object.entries(chip)) {
      const ink = need(theme, vars, "muted-foreground", "the filled chip");
      for (const name of ink ? NEUTRAL_SURFACES : []) {
        const surface = need(theme, vars, name, "the filled chip");
        if (!surface) continue;
        let ground = oklchToLinearSrgb(...surface);
        for (const layer of layers) {
          const fill = need(theme, vars, layer, "the filled chip");
          if (fill) ground = compositeOver(fill, fill[3] ?? 1, ground);
        }
        checked++;
        const ratio = contrastCompositeBg(ink, ground);
        if (ratio < AA_NORMAL)
          fail(
            `${theme}: the placeholder of a filled chip, ${state} (${layers.join(" + ")}), over ${name} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
          );
      }
    }

    // 4. Non-text UI parts (1.4.11).
    for (const part of NONTEXT) {
      const ink = need(theme, vars, part, "a non-text UI part");
      if (!ink) continue;
      for (const name of NEUTRAL_SURFACES) {
        const surface = need(theme, vars, name, `non-text ${part}`);
        if (surface)
          gate(theme, ink, surface, AA_NONTEXT, `non-text ${part} on ${name}`);
      }
    }
    // 4a. POPUP OVER A MODAL (BRD-1, Regent F32, 2026-11-20; edge restored 2026-11-22). In dark,
    //     elevation is lightness: an anchored popup's fill (`popover-raised`, through
    //     `surface-popup`) sits above the modal surfaces (Dialog, Sheet and Drawer paint `popover`;
    //     cards paint `card`). Its edge, `popover-border`, is the standard hairline in both themes
    //     (Regent operator, 2026-11-22: "border of popovers is darker color, not standard border
    //     color"): the lift and the shadow carry the boundary, never a heavier line.
    {
      const edge = need(theme, vars, "popover-border", "the popup edge");
      const hairline = need(theme, vars, "border", "the popup edge");
      if (edge && hairline) {
        checked++;
        if (edge.join(" ") !== hairline.join(" "))
          fail(
            `${theme}: popover-border must be the border hairline (${hairline.join(" ")}), not ${edge.join(" ")}`,
          );
      }
    }
    if (theme === "dark") {
      const popup = need(theme, vars, "popover-raised", "the popup lift");
      const modals = ["popover", "card"].map((name) =>
        need(theme, vars, name, "the popup lift"),
      );
      for (const [i, modal] of modals.entries()) {
        if (!popup || !modal) continue;
        checked++;
        if (
          relLum(oklchToLinearSrgb(...popup)) <=
          relLum(oklchToLinearSrgb(...modal))
        )
          fail(
            `${theme}: popover-raised must sit above ${["popover", "card"][i]} — a popup over a dialog has no lift`,
          );
      }
    }
    // The track is translucent `state-tile` (COL-24), so it is measured composited over every
    // resting tone a bar can sit on.
    for (const part of TRACK_FILLS) {
      const ink = need(theme, vars, part, "a progress fill");
      const track = need(theme, vars, "state-tile", `progress ${part}`);
      if (!ink || !track) continue;
      for (const tone of ["canvas", "surface", "raised"]) {
        const ground = need(theme, vars, tone, `progress ${part}`);
        if (!ground) continue;
        checked++;
        const r = ratioLin(solidLin(ink), overLin(track, solidLin(ground)));
        if (r < AA_NONTEXT)
          fail(
            `${theme}: progress ${part} on its state-tile track over ${tone} = ${r.toFixed(2)}:1 (needs ${AA_NONTEXT}:1)`,
          );
      }
    }
    // 4a'. SWITCH ON vs OFF (Phase 8 T3, 2026-12-15). On is the checked fill (`primary`); off is
    //     `control-boundary` filled in light and, in dark, the bare surface inside a
    //     `control-boundary` outline. 1.4.11's 3:1 is not enough here: the old dark off track
    //     (`control-boundary` filled, 4.2–4.8:1 from on) read as close in tone to on, so the two
    //     states must differ by SWITCH_STATE_STEP (5:1; light measures 5.3–5.5:1, dark about 15:1).
    for (const tone of ["canvas", "surface", "raised"]) {
      const ground = need(theme, vars, tone, "the switch states");
      const on = need(theme, vars, "primary", "the switch states");
      const boundary = need(
        theme,
        vars,
        "control-boundary",
        "the switch states",
      );
      if (!ground || !on || !boundary) continue;
      checked++;
      const off =
        theme === "dark"
          ? solidLin(ground)
          : overLin(boundary, solidLin(ground));
      const r = ratioLin(overLin(on, solidLin(ground)), off);
      if (r < SWITCH_STATE_STEP)
        fail(
          `${theme}: switch on (primary) vs off over ${tone} = ${r.toFixed(2)}:1 (needs ${SWITCH_STATE_STEP}:1)`,
        );
    }
    for (const part of MARKERS) {
      const ink = need(theme, vars, part, "a marker");
      if (!ink) continue;
      for (const name of MARKER_SURFACES) {
        const surface = need(theme, vars, name, `marker ${part}`);
        if (surface)
          gate(theme, ink, surface, AA_NONTEXT, `marker ${part} on ${name}`);
      }
    }

    // 4b. TEXT-ENTRY BORDER STEPS (FOC-16, FOC-10, FOC-14; WCAG 1.4.11 >= 3:1 at focus).
    //     A text field cannot tell mouse from keyboard, so it signals focus with its border alone:
    //     `input-focus`, composited at its own alpha. That is the whole focus affordance of every
    //     Input, Textarea, OTP slot, Combobox, input group and boxed TextEdit, so it is measured, at
    //     3:1, on every neutral surface. Rest (`border`) < hover (`input-hover`) < focus, so each
    //     state is a step above the last rather than a jump.
    //     FOC-17 (amended 2026-12-15): the REST step has no floor. A field at rest is identified
    //     by its fill, its content and its chevron, so its edge is not the sole cue WCAG 1.4.11
    //     asks 3:1 of; the sole-cue marks (unchecked box and radio, off switch) are gated on
    //     `control-boundary` in SURFACE_NONTEXT_INKS instead.
    {
      const steps = ["border", "input-hover", "input-focus"].map((name) => [
        name,
        need(theme, vars, name, "the text-entry border steps"),
      ]);
      if (steps.every(([, token]) => token)) {
        for (const name of NEUTRAL_SURFACES) {
          const surface = need(
            theme,
            vars,
            name,
            "the text-entry border steps",
          );
          if (!surface) continue;
          checked++;
          const ratios = steps.map(([, token]) =>
            contrastCompositeBg(
              surface,
              compositeLinear(token, token[3] ?? 1, surface),
            ),
          );
          const [rest, hover, focus] = ratios;
          if (focus < AA_NONTEXT)
            fail(
              `${theme}: text-entry focus border input-focus on ${name} = ${focus.toFixed(2)}:1 (needs ${AA_NONTEXT}:1)`,
            );
          if (!(rest < hover && hover < focus))
            fail(
              `${theme}: text-entry border steps on ${name} are out of order (rest ${rest.toFixed(2)}, hover ${hover.toFixed(2)}, focus ${focus.toFixed(2)})`,
            );
        }
      }
    }

    // 5. Categorical chart hues and the stage hues.
    for (const token of [...CHART_TOKENS, ...STAGE_TOKENS]) {
      const hue = need(theme, vars, token, "a categorical chart hue");
      if (!hue) continue;
      for (const name of CATEGORICAL_SURFACES) {
        const surface = need(theme, vars, name, `categorical ${token}`);
        if (surface)
          gate(
            theme,
            hue,
            surface,
            AA_NONTEXT,
            `categorical ${token} on ${name}`,
          );
      }
    }

    // 6. Brand text.
    {
      const ink = need(theme, vars, "brand-text", "the brand ink");
      if (ink) {
        for (const name of BRAND_TEXT_SURFACES) {
          const surface = need(theme, vars, name, "brand-text");
          if (surface)
            gate(theme, ink, surface, AA_NORMAL, `brand-text on ${name}`);
        }
      }
    }

    // 6b. R16: StrengthBars' empty bars are decoration that carries the scale ("3 of 4"), so the
    //     `strength-track`, composited at its own alpha, clears 1.5:1 on every neutral surface, and
    //     the filled ink clears 3:1 against the track it sits beside.
    {
      const track = need(theme, vars, "strength-track", "R16 strength bars");
      const ink = need(theme, vars, "foreground", "R16 strength bars");
      if (track && ink) {
        for (const name of new Set([
          ...NEUTRAL_SURFACES,
          "surface",
          "raised",
        ])) {
          const surface = need(theme, vars, name, "strength-track");
          if (!surface) continue;
          checked += 2;
          const ground = compositeLinear(track, track[3] ?? 1, surface);
          const onSurface = contrastCompositeBg(surface, ground);
          if (onSurface < STRENGTH_TRACK_FLOOR)
            fail(
              `${theme}: strength-track on ${name} = ${onSurface.toFixed(2)}:1 (needs ${STRENGTH_TRACK_FLOOR}:1, R16)`,
            );
          const inkOnTrack = contrastCompositeBg(ink, ground);
          if (inkOnTrack < AA_NONTEXT)
            fail(
              `${theme}: foreground bar beside strength-track on ${name} = ${inkOnTrack.toFixed(2)}:1 (needs ${AA_NONTEXT}:1, R16)`,
            );
        }
      }
    }

    // 6c. OVL-33: the drawer's grab handle is non-text decoration that says "drag me", so
    //     `drawer-handle`, composited at its own alpha, clears 1.5:1 on the drawer's surface
    //     (`popover`) and on the raised popup fill, in both themes.
    {
      const handle = need(theme, vars, "drawer-handle", "OVL-33 drawer handle");
      if (handle) {
        for (const name of ["popover", "popover-raised"]) {
          const surface = need(theme, vars, name, "drawer-handle");
          if (!surface) continue;
          checked += 1;
          const ground = compositeLinear(handle, handle[3] ?? 1, surface);
          const onSurface = contrastCompositeBg(surface, ground);
          if (onSurface < DRAWER_HANDLE_FLOOR)
            fail(
              `${theme}: drawer-handle on ${name} = ${onSurface.toFixed(2)}:1 (needs ${DRAWER_HANDLE_FLOOR}:1, OVL-33)`,
            );
        }
      }
    }

    // 7. The tag palette: text on its own subtle fill and as page text, base as a non-text accent.
    for (const hue of TAG_HUES) {
      const base = need(theme, vars, `tag-${hue}`, "a tag base");
      const subtle = need(
        theme,
        vars,
        `tag-${hue}-subtle`,
        "a tag subtle fill",
      );
      const text = need(theme, vars, `tag-${hue}-text`, "a tag ink");
      if (!base || !subtle || !text) continue;
      gate(
        theme,
        text,
        subtle,
        AA_NORMAL,
        `tag-${hue}-text on tag-${hue}-subtle`,
      );
      for (const name of CATEGORICAL_SURFACES) {
        const surface = need(theme, vars, name, `tag-${hue}`);
        if (!surface) continue;
        gate(theme, text, surface, AA_NORMAL, `tag-${hue}-text on ${name}`);
        gate(
          theme,
          base,
          surface,
          AA_NONTEXT,
          `categorical tag-${hue} on ${name}`,
        );
      }
    }

    // 7a. DS-2.4 file tiles: each kind's ink is a non-text mark on its own subtle fill (3:1) and its
    // text reads on that fill (4.5:1). DS-2.5 hero grounds: hero-ink and hero-ink-muted read 4.5:1 on
    // every hero ground and wash as its surface lays it.
    for (const kind of FILE_KINDS) {
      const ink = need(theme, vars, `file-${kind}`, "a file tile ink");
      const subtle = need(
        theme,
        vars,
        `file-${kind}-subtle`,
        "a file tile fill",
      );
      const text = need(theme, vars, `file-${kind}-text`, "a file tile text");
      if (!ink || !subtle || !text) continue;
      gate(
        theme,
        ink,
        subtle,
        AA_NONTEXT,
        `file-${kind} on file-${kind}-subtle`,
      );
      gate(
        theme,
        text,
        subtle,
        AA_NORMAL,
        `file-${kind}-text on file-${kind}-subtle`,
      );
    }
    {
      const surface = need(theme, vars, "surface", "the hero ground");
      const onWash = (ink, inkName, stop, lay, recipe, ground, over) => {
        const color = need(theme, vars, stop, "a wash's stop");
        if (!color) return;
        checked++;
        const ratio = contrastCompositeBg(
          ink,
          compositeOver(color, lay, solidLin(ground)),
        );
        if (ratio < AA_NORMAL)
          fail(
            `${theme}: ${inkName} on ${recipe}'s ${stop} at ${Math.round(lay * 100)}% over ${over} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
          );
      };
      // A patterned card's own words, at rest and hovered (a press keeps it), under the mesh and the grain; and a
      // comment's active highlight, on every ground a document is read on.
      for (const inkName of WASH_INKS) {
        const ink = need(theme, vars, inkName, "ink on a wash");
        const card = need(theme, vars, "card", "a patterned card");
        const hover = need(theme, vars, "state-hover", "a hovered card");
        if (!ink || !card || !surface || !hover) continue;
        const fills = [
          ["card", solidLin(card)],
          ["card with state-hover", overLin(hover, solidLin(card))],
        ];
        // The grain covers the card evenly: mid grey, multiplied in light and screened in dark.
        const grain = ["alpha", "opacity"].reduce(
          (lay, part) =>
            lay *
            Number(
              new RegExp(`--pattern-grain-${part}:\\s*([\\d.]+);`, "u").exec(
                css,
              )?.[1],
            ),
          1,
        );
        for (const [over, fill] of fills) {
          checked++;
          const grained = fill.map((c) => {
            const rest = lin2gam(clamp(c));
            const laid = theme === "dark" ? 1 - (1 - rest) / 2 : rest / 2;
            return gam2lin(rest + (laid - rest) * grain);
          });
          const ratio = contrastCompositeBg(ink, grained);
          // Written so a missing token (NaN) fails too.
          if (!(ratio >= AA_NORMAL))
            fail(
              `${theme}: ${inkName} on the grain over ${over} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
            );
        }
        for (const [name, ground] of still) {
          if (ground.text !== "card") continue;
          for (const [over, fill] of fills) {
            checked++;
            const worst = Math.min(
              ...cardGrounds(theme, vars, ground, fill).map((g) =>
                contrastCompositeBg(ink, g),
              ),
            );
            if (worst < AA_NORMAL)
              fail(
                `${theme}: ${inkName} on the ${name} ground over ${over} falls to ${worst.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
              );
          }
        }
      }
      for (const [state, inks] of [
        ["rest", ["foreground", "muted-foreground", "link"]],
        ["open", ["foreground"]],
      ])
        for (const inkName of inks) {
          const ink = need(theme, vars, inkName, "ink on an annotation");
          if (!ink) continue;
          for (const { color, mix } of annotation[state])
            for (const over of ["background", "card", "surface"])
              onWash(
                ink,
                inkName,
                color,
                mix,
                `the ${state} annotation`,
                vars[over],
                over,
              );
        }
      for (const inkName of ["hero-ink", "hero-ink-muted"]) {
        const ink = need(theme, vars, inkName, "a hero ink");
        if (!ink || !surface) continue;
        for (const [recipe, washes] of Object.entries(hero.washes))
          for (const { color, mix } of washes)
            onWash(ink, inkName, color, mix[theme], recipe, surface, "surface");
        for (const [recipe, grounds] of groundsOf(hero, theme, vars)) {
          checked++;
          const worst = Math.min(
            ...grounds.map((ground) => contrastCompositeBg(ink, ground)),
          );
          if (worst < AA_NORMAL)
            fail(
              `${theme}: ${inkName} on ${recipe} falls to ${worst.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
            );
        }
      }
    }

    // 7b. The tag hues read apart and none is muddy (2026-12-15, #1193 rerun): every chromatic pair
    // is at least TAG_DELTA_E_MIN apart in OKLab, and no base sits in the olive/khaki band (a
    // yellow-green hue at low chroma), which reads as dirt beside the clean hues.
    {
      const bases = TAG_HUES.filter((hue) => hue !== "gray")
        .map((hue) => [hue, vars[`tag-${hue}`]])
        .filter(([, c]) => c);
      for (let i = 0; i < bases.length; i++) {
        const [name, [, C, H]] = bases[i];
        checked++;
        if (H >= OLIVE_BAND[0] && H <= OLIVE_BAND[1] && C < OLIVE_MIN_CHROMA)
          fail(
            `${theme}: tag-${name} is olive/khaki (hue ${H}, chroma ${C}; a hue in ${OLIVE_BAND.join("–")}° needs chroma ≥ ${OLIVE_MIN_CHROMA})`,
          );
        for (let j = i + 1; j < bases.length; j++) {
          checked++;
          const [other, c2] = bases[j];
          const a = oklab(oklchToLinearSrgb(...bases[i][1]));
          const b = oklab(oklchToLinearSrgb(...c2));
          const dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          if (dE < TAG_DELTA_E_MIN)
            fail(
              `${theme}: tag-${name} and tag-${other} are ΔE_ok ${dE.toFixed(3)} apart (needs ${TAG_DELTA_E_MIN})`,
            );
        }
      }
    }

    // 8. Media chrome, measured over the light page as the worst-case backdrop in both runs.
    {
      const ink = need(theme, vars, "media-foreground", "the media ink");
      const worstBackdrop = light.background;
      for (const [scrimName, floor, label] of MEDIA_CASES) {
        const scrim = need(theme, vars, scrimName, "a media scrim");
        if (!ink || !scrim || !worstBackdrop) continue;
        const scrimAlpha = scrim[3];
        if (!(scrimAlpha > 0 && scrimAlpha < 1)) {
          fail(
            `${theme}: ${scrimName} must be an alpha colour (got alpha ${scrimAlpha}) — fail-closed`,
          );
          continue;
        }
        checked++;
        const composite = compositeLinear(scrim, scrimAlpha, worstBackdrop);
        const ratio = contrastCompositeBg(ink, composite);
        if (ratio < floor) {
          fail(
            `${theme}: media-foreground on ${scrimName} over a light page (${label}) = ${ratio.toFixed(2)}:1 (needs ${floor}:1)`,
          );
        }
      }
    }

    // 9. Desktop glass: both inks on the opaque fallback and on the modelled worst-case backdrop.
    {
      const surface = need(theme, vars, "popover", "the glass fallback");
      const hostile = GLASS_HOSTILE_CONTENT[theme];
      for (const inkName of GLASS_INKS) {
        const ink = need(theme, vars, inkName, "a glass ink");
        if (!ink || !surface) continue;
        // The contrast maths reads L/C/H only, so a translucent ink would be measured as if it
        // were solid. Glass ink must be opaque: it is the one thing on the surface that is.
        if (ink[3] !== 1) {
          fail(
            `${theme}: ${inkName} must be opaque (got alpha ${ink[3]}) — fail-closed`,
          );
          continue;
        }
        gate(
          theme,
          ink,
          surface,
          AA_NORMAL,
          `${inkName} on popover (glass fallback)`,
        );
        checked++;
        const ratio = contrastCompositeBg(
          ink,
          compositeLinear(surface, GLASS_VEIL_FLOOR, hostile),
        );
        if (ratio < AA_NORMAL) {
          fail(
            `${theme}: ${inkName} on worst-case native glass (popover@${Math.round(GLASS_VEIL_FLOOR * 100)}% over ${theme === "light" ? "black" : "white"}) = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
          );
        }
      }
    }

    // 9b. The phone chrome's material: both inks over the worst content the blur can show, and on the
    // solid that replaces it (Reduce Transparency, Increase Contrast).
    {
      const fill = need(theme, vars, "glass-fill", "the phone chrome's fill");
      const solid = need(
        theme,
        vars,
        "glass-solid",
        "the phone chrome's solid fallback",
      );
      // Not a colour, so `parseBlock` leaves it out.
      const saturate = Number(/--glass-saturate:\s*([\d.]+)/.exec(css)?.[1]);
      if (!(saturate >= 1))
        fail(`${theme}: glass-saturate is missing or under 1 — fail-closed`);
      if (solid && solid[3] !== 1)
        fail(`${theme}: glass-solid must be opaque (got alpha ${solid[3]})`);
      if (fill && !(fill[3] > 0 && fill[3] < 1))
        fail(
          `${theme}: glass-fill must be translucent (got alpha ${fill[3]}) — fail-closed`,
        );
      for (const inkName of GLASS_INKS) {
        const ink = need(theme, vars, inkName, "a glass ink");
        if (!ink || !fill || !solid || !(saturate >= 1)) continue;
        gate(theme, ink, solid, AA_NORMAL, `${inkName} on glass-solid`);
        for (const [content, lin] of chromeContent(vars)) {
          checked++;
          const under = saturateLin(lin, saturate);
          const ratio = contrastCompositeBg(
            ink,
            compositeOver(fill, fill[3], under),
          );
          const clear = contrastCompositeBg(
            ink,
            compositeOver(vars.popover, CLEAR_GLASS, under),
          );
          // Written so a mix that couldn't be read (NaN) fails too.
          if (!(clear >= AA_NORMAL))
            fail(
              `${theme}: ${inkName} on the clear glass over ${content} = ${clear.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
            );
          if (ratio < AA_NORMAL)
            fail(
              `${theme}: ${inkName} on the phone chrome over ${content} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
            );
        }
      }
    }

    // 9c. The phone's tab bar: both inks on its veil, and the current tab's ink on its pill.
    {
      const page = need(theme, vars, "background", "the tab bar's veil");
      const pill = need(
        theme,
        vars,
        "state-selected",
        "the current tab's pill",
      );
      const { alpha, saturate } = TABBAR_VEIL;
      if (!(alpha > 0 && saturate >= 1))
        fail(`${theme}: tabbar-veil has no readable fill — fail-closed`);
      for (const inkName of GLASS_INKS) {
        const ink = need(theme, vars, inkName, "a glass ink");
        if (!ink || !page || !pill) continue;
        for (const [content, lin] of chromeContent(vars)) {
          checked++;
          const veil = compositeOver(page, alpha, saturateLin(lin, saturate));
          const ground =
            inkName === "glass-ink" ? compositeOver(pill, pill[3], veil) : veil;
          const ratio = contrastCompositeBg(ink, ground);
          if (ratio < AA_NORMAL)
            fail(
              `${theme}: ${inkName} on the phone's tab bar over ${content} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
            );
        }
      }
    }

    // 10. Surface steps (BRD-14 amended): tones, edges, state fills and every ink on them.
    steps[theme] = surfaceSteps(theme, vars, fail, count);
  }

  // 11. The accent themes (COL-27): seven accents × two modes, each resolved the way the browser
  //     does — the theme's own values with that accent's block over them. Black has a block too (a
  //     Black card inside a violet page), so it is measured like the rest.
  for (const id of ACCENT_IDS) {
    const selectors = accentSelectors(id);
    for (const mode of ["light", "dark"]) {
      const theme = `${mode}/${id}`;
      const start = css.indexOf(`${selectors[mode]} {`);
      if (start === -1) {
        fail(`${theme}: the accent block is missing — fail-closed`);
        continue;
      }
      const block = parseBlock(
        `.accent ${css.slice(css.indexOf("{", start), css.indexOf("}", start) + 1)}`,
        ".accent",
      );
      for (const key of ACCENT_KEYS)
        if (!block[key]) fail(`${theme}: ${key} is missing — fail-closed`);
      if (!ACCENT_KEYS.every((key) => block[key])) continue;
      const vars = { ...themes[mode], ...block };
      const over = (token, ground) =>
        compositeLinear(token, token[3] ?? 1, ground);
      const composite = (ink, ground, floor, label) => {
        checked++;
        const ratio = contrastCompositeBg(ink, ground);
        if (ratio < floor)
          fail(`${theme}: ${label} = ${ratio.toFixed(2)}:1 (needs ${floor}:1)`);
      };
      const label = vars["primary-foreground"];
      for (const name of NEUTRAL_SURFACES) {
        const surface = need(theme, vars, name, "an accent surface");
        if (!surface) continue;
        // FOC-17: the sole-cue control boundary (unchecked box and radio, off switch) holds 3:1
        // under every accent (it is neutral today; this keeps it so if an accent block ever
        // retunes a surface or the boundary).
        const boundary = need(theme, vars, "control-boundary", "FOC-17");
        if (boundary)
          composite(
            surface,
            over(boundary, surface),
            AA_NONTEXT,
            `control-boundary on ${name}`,
          );
        // The label on the fill at rest, hovered and pressed. Black's hover and pressed are
        // translucent, so the surface under the control is part of the measurement.
        for (const fill of [
          "primary",
          "primary-hover",
          "primary-pressed",
          "primary-focus",
        ])
          composite(
            label,
            over(vars[fill], surface),
            AA_NORMAL,
            `primary-foreground on ${fill} over ${name}`,
          );
        // FOC-13: the keyboard focus fill is the only focus cue a solid primary control shows (no
        // ring), so it must read as a change: 3:1 or more against the resting fill.
        // Both fills are opaque, so the first is measured as is.
        composite(
          vars["primary-focus"],
          over(vars.primary, surface),
          AA_NONTEXT,
          `primary-focus against primary over ${name}`,
        );
        gate(theme, vars.primary, surface, AA_NONTEXT, `primary on ${name}`);
        gate(theme, vars.unread, surface, AA_NONTEXT, `unread on ${name}`);
        gate(theme, vars.presence, surface, AA_NONTEXT, `presence on ${name}`);
        // MOT-19: the live words' sweep, both ends, under every accent.
        for (const ink of ["muted-foreground", "shimmer-highlight"])
          gate(theme, vars[ink], surface, AA_NORMAL, `${ink} on ${name}`);
        checked++;
        const hovered = relLum(over(vars["link-hover"], surface)) + 0.05;
        const ground = relLum(oklchToLinearSrgb(...surface)) + 0.05;
        const ratio = Math.max(hovered, ground) / Math.min(hovered, ground);
        if (ratio < AA_NORMAL)
          fail(
            `${theme}: link-hover on ${name} = ${ratio.toFixed(2)}:1 (needs ${AA_NORMAL}:1)`,
          );
        // Readable ink, at rest and on a hovered row.
        for (const ink of ["primary-text", "link"]) {
          gate(theme, vars[ink], surface, AA_NORMAL, `${ink} on ${name}`);
          composite(
            vars[ink],
            over(vars["state-hover"], surface),
            AA_NORMAL,
            `${ink} on state-hover over ${name}`,
          );
        }
      }
      for (const name of NAV_SURFACES) {
        const surface = need(theme, vars, name, "a navigation surface");
        if (!surface) continue;
        const ground = over(vars["nav-selected"], surface);
        for (const [ink, floor] of [
          ["nav-selected-foreground", AA_NORMAL],
          ["nav-selected-icon", AA_NORMAL],
          ["unread", AA_NONTEXT],
        ])
          composite(
            vars[ink],
            ground,
            floor,
            `${ink} on nav-selected over ${name}`,
          );
      }
      // The surface-step gate again under the accent: it re-points nav-selected and the accent inks.
      surfaceSteps(theme, vars, fail, count);
    }
  }

  return { failures, checked, clipped, steps };
}

// ── self-test ───────────────────────────────────────────────────────────────────────────────────

/**
 * Observe the gate failing. A contrast gate that has never been seen rejecting a colour is
 * indistinguishable from one that cannot. Each claim mutates the REAL generated theme in a temp
 * copy, so the fixtures stay honest as the token set evolves.
 */
function selfTest(themePath) {
  const base = readFileSync(themePath, "utf8");
  const problems = [];
  let claims = 0;
  const claim = (label, ok) => {
    claims++;
    console.log(
      `contrast-check:selftest ${ok ? "observed" : "DID NOT OBSERVE"} — ${label}`,
    );
    if (!ok) problems.push(label);
  };
  const failsWith = (mutate) => checkTheme(mutate(base)).failures.length > 0;
  const swap =
    (name, value, scope = ":root") =>
    (css) => {
      const block = css.match(
        new RegExp(scope.replace(".", "\\.") + "\\s*\\{[^}]*\\}"),
      )[0];
      return css.replace(
        block,
        block.replace(new RegExp(`--${name}:[^;]+;`), `--${name}: ${value};`),
      );
    };
  const drop =
    (name, scope = ":root") =>
    (css) => {
      const block = css.match(
        new RegExp(scope.replace(".", "\\.") + "\\s*\\{[^}]*\\}"),
      )[0];
      return css.replace(
        block,
        block.replace(new RegExp(`\\s*--${name}:[^;]+;`), ""),
      );
    };

  claim("the shipped theme passes", checkTheme(base).failures.length === 0);
  // The gate reads the grounds from utilities.css: an edit there alone must fail it.
  const utilities = readUtilities();
  const grounds = (from, to) =>
    utilities.includes(from) &&
    checkTheme(base, { utilities: utilities.replace(from, to) }).failures
      .length > 0;
  claim(
    "a dark conic ring turned up in utilities.css is rejected",
    grounds("--hero-ring: 0.34", "--hero-ring: 0.8"),
  );
  claim(
    "a light aurora field laid heavier in utilities.css is rejected",
    grounds("--hero-mix-a: 46%", "--hero-mix-a: 95%"),
  );
  // A card's still ground, from tokens/grounds.json: the same edit there must fail it.
  claim(
    "a card's mesh laid heavier in grounds.json is rejected",
    checkTheme(base, {
      still: STILL_GROUNDS.map(([name, ground]) => [
        name,
        name === "mesh-faint"
          ? {
              ...ground,
              washes: ground.washes.map((wash) => ({ ...wash, light: 30 })),
            }
          : ground,
      ]),
    }).failures.length > 0,
  );
  claim(
    "an active annotation too deep for the page's ink is rejected",
    checkTheme(base, {
      annotation: {
        rest: [],
        open: [{ color: "foreground", mix: 0.5 }],
      },
    }).failures.length > 0,
  );
  claim(
    "an open filled chip that lays the selected step over its rest fill is rejected",
    checkTheme(base, { chip: { open: ["state-hover", "state-selected"] } })
      .failures.length > 0,
  );
  claim(
    "secondary ink lightened past AA on `muted` is rejected",
    failsWith(swap("muted-foreground", "oklch(0.62 0 0)")),
  );
  claim(
    "a live-words sweep that lightens past AA on `muted` is rejected (MOT-19)",
    failsWith(swap("shimmer-highlight", "oklch(0.62 0 0)")),
  );
  claim(
    "body ink dimmed past AA on the page is rejected",
    failsWith(swap("foreground", "oklch(0.62 0 0)")),
  );
  claim(
    "a status fill too pale to read as text is rejected",
    failsWith(swap("success", "oklch(0.82 0.15 150)")),
  );
  claim(
    "a status foreground that vanishes on its own fill is rejected",
    failsWith(swap("warning-foreground", "oklch(0.78 0 0)")),
  );
  claim(
    "a status ink that fails on its own 10% tint is rejected",
    failsWith(swap("info-text", "oklch(0.64 0.169 256)")),
  );
  claim(
    "a focus ring below the 1.4.11 non-text floor is rejected",
    failsWith(swap("ring", "oklch(0.95 0 0)")),
  );
  claim(
    "a text-entry focus border below 3:1 is rejected",
    failsWith(swap("input-focus", "oklch(0.145 0 0 / 0.3)")),
  );
  claim(
    "text-entry border steps out of order (hover above focus) are rejected",
    failsWith(swap("input-hover", "oklch(0.145 0 0 / 0.7)")),
  );
  claim(
    "a control boundary below 3:1 is rejected (FOC-17)",
    failsWith(swap("control-boundary", "oklch(0.145 0 0 / 0.3)")),
  );
  claim(
    "a light off switch too close to its on fill is rejected",
    failsWith(swap("control-boundary", "oklch(0.145 0 0 / 0.75)")),
  );
  claim(
    "a chart hue below the 1.4.11 non-text floor is rejected",
    failsWith(swap("chart-4", "oklch(0.95 0.05 41)")),
  );
  claim(
    "a tag ink that fails on its own subtle fill is rejected",
    failsWith(swap("tag-blue-text", "oklch(0.88 0.04 256)")),
  );
  claim(
    "an olive tag hue is rejected",
    failsWith(swap("tag-lime", "oklch(0.6 0.13 117)")),
  );
  claim(
    "two tag hues too close to tell apart are rejected",
    failsWith(swap("tag-pink", "oklch(0.6 0.16 340)")),
  );
  claim(
    "a media scrim thinned below the AA text floor is rejected",
    failsWith(swap("media-scrim", "oklch(0.13 0.002 75 / 0.12)")),
  );
  claim(
    "a scrim authored as an opaque colour is rejected",
    failsWith(swap("media-scrim", "oklch(0.13 0.002 75)")),
  );
  claim(
    "a glass ink that passes on popover but not on worst-case native glass is rejected",
    failsWith(swap("glass-ink-muted", "oklch(0.5 0 0)")),
  );
  claim(
    "a dark glass ink that fails over white content behind the glass is rejected",
    failsWith(swap("glass-ink-muted", "oklch(0.708 0 0)", ".dark")),
  );
  claim(
    "a translucent glass ink is rejected rather than measured as solid",
    failsWith(swap("glass-ink", "oklch(0.145 0 0 / 0)")),
  );
  claim(
    "phone chrome too thin for the secondary ink over white content is rejected",
    failsWith(swap("glass-fill", "oklch(0.269 0 0 / 0.6)", ".dark")),
  );
  claim(
    "a page colour the tab bar's inks can't be read on is rejected",
    failsWith(swap("background", "oklch(0.5 0 0)", ".dark")),
  );
  claim(
    "a see-through fallback for Reduce Transparency is rejected",
    failsWith(swap("glass-solid", "oklch(1 0 0 / 0.7)")),
  );
  claim(
    "a tag hue too pale for the hero ink on a dark still ground is rejected",
    failsWith(swap("tag-purple", "oklch(1 0 0)", ".dark")),
  );
  claim(
    "a missing glass ink is rejected rather than skipped",
    failsWith(drop("glass-ink")),
  );
  claim(
    "a dark popup edge heavier than the hairline is rejected",
    failsWith(swap("popover-border", "oklch(0.52 0 0)", ".dark")),
  );
  claim(
    "a dark popup that does not sit above the modal surface is rejected",
    failsWith(swap("popover-raised", "oklch(0.205 0 0)", ".dark")),
  );
  claim(
    "a missing popup edge is rejected rather than skipped",
    failsWith((css) =>
      drop("popover-border")(drop("popover-border", ".dark")(css)),
    ),
  );
  claim(
    "a DARK-only regression is caught (the light half alone is not enough)",
    failsWith(swap("muted-foreground", "oklch(0.36 0 0)", ".dark")),
  );
  claim(
    "a missing token is rejected rather than skipped",
    failsWith(drop("brand-text")),
  );
  claim(
    "a light surface with no edge, melting into the page (ΔL 0.018), is rejected",
    failsWith(swap("surface-edge", "oklch(0.145 0 0 / 0)")),
  );
  claim(
    "a dark nested surface whose edge is too faint is rejected",
    failsWith(swap("surface-edge", "oklch(0.985 0 0 / 0.01)", ".dark")),
  );
  claim(
    "a resting edge as heavy as the hairline (a border by another name) is rejected",
    failsWith(swap("surface-edge", "oklch(0.145 0 0 / 0.12)")),
  );
  claim(
    "a hover fill too faint to step from its surface is rejected",
    failsWith(swap("state-hover", "oklch(0.145 0 0 / 0.02)")),
  );
  claim(
    "a selected fill lighter than hover (steps out of order) is rejected",
    failsWith(swap("state-selected", "oklch(0.145 0 0 / 0.045)")),
  );
  claim(
    "a focus wash too strong for secondary text on a surface is rejected",
    failsWith(swap("state-focus", "oklch(0.55 0.19 256 / 0.18)")),
  );
  claim(
    "a missing surface edge is rejected rather than skipped",
    failsWith(drop("surface-edge")),
  );

  const accentSwap = (id, mode, name, value) => (css) => {
    const start = css.indexOf(`${accentSelectors(id)[mode]} {`);
    const end = css.indexOf("}", start);
    return (
      css.slice(0, start) +
      css
        .slice(start, end)
        .replace(new RegExp(`--${name}:[^;]+;`), `--${name}: ${value};`) +
      css.slice(end)
    );
  };
  claim(
    "an accent hover that fades its label is rejected",
    failsWith(
      accentSwap("orange", "light", "primary-hover", "oklch(0.7 0.14 45)"),
    ),
  );
  claim(
    "an accent ink too dark to read in dark mode is rejected",
    failsWith(
      accentSwap("violet", "dark", "primary-text", "oklch(0.5 0.2 293)"),
    ),
  );
  claim(
    "an accent label too pale for its own nav tint is rejected",
    failsWith(
      accentSwap(
        "green",
        "light",
        "nav-selected-foreground",
        "oklch(0.6 0.13 150)",
      ),
    ),
  );
  claim(
    "a missing accent block is rejected rather than skipped",
    failsWith((css) =>
      css.replaceAll('[data-accent="teal"]', '[data-accent="gone"]'),
    ),
  );

  // A malformed value must throw rather than be quietly ignored.
  let threw = false;
  try {
    checkTheme(swap("primary", "oklch(bogus)")(base));
  } catch {
    threw = true;
  }
  claim("an unparseable OKLCH token throws instead of being skipped", threw);

  if (problems.length) {
    console.error(
      `✗ contrast-check:selftest: ${problems.length} claim(s) not observed`,
    );
    return 1;
  }
  console.log(`✓ contrast-check:selftest: ${claims} claims observed`);
  return 0;
}

// ── cli ─────────────────────────────────────────────────────────────────────────────────────────

const argv = process.argv.slice(2);
const themePath =
  argv.find((a) => !a.startsWith("-")) ??
  "packages/design-tokens/dist/theme.css";

if (argv.includes("--self-test")) {
  process.exit(selfTest(themePath));
}

const { failures, checked, clipped, steps } = checkTheme(
  readFileSync(themePath, "utf8"),
);
// `--steps` prints the measured surface table (ΔL in OKLCH lightness), both themes.
if (argv.includes("--steps")) {
  for (const [theme, rows] of Object.entries(steps)) {
    console.log(
      `\nsurface steps — ${theme} (ΔL; tone min ${TONE_STEP_MIN}, edge min ${EDGE_STEP_MIN}, state min ${STATE_STEP_MIN})`,
    );
    for (const { parent, child, tone, edge, line } of rows.pairs)
      console.log(
        `  ${`${parent} → ${child}`.padEnd(30)} tone ${tone.toFixed(3)}${tone >= TONE_STEP_MIN ? " (tone)" : ""}${line ? `  ${edge} line ${line.parent.toFixed(3)} / ${line.own.toFixed(3)}` : ""}`,
      );
    console.log(
      `  ${"fill over tone".padEnd(30)} ${STATE_FILLS.map((f) => f.replace("state-", "").padStart(9)).join("")}`,
    );
    for (const { tone, step } of rows.fills)
      console.log(
        `  ${tone.padEnd(30)} ${STATE_FILLS.map((f) => step[f].toFixed(3).padStart(9)).join("")}`,
      );
  }
  console.log("");
}
for (const failure of failures) console.error(`✗ ${failure}`);
if (failures.length) {
  console.error(
    `\n✗ contrast-check: ${failures.length} contrast/gamut contract failure(s)`,
  );
  process.exit(1);
}
if (clipped.size) {
  const rows = [...clipped.entries()];
  const maxExcursion = Math.max(...rows.map(([, report]) => report.excursion));
  console.warn(
    `⚠ contrast-check gamut: ${rows.length} unique OKLCH token value(s) require sRGB clipping for WCAG calculation (max linear-channel excursion ${maxExcursion.toFixed(4)}): ${rows
      .map(([token, report]) => `--${token} [${[...report.themes].join("+")}]`)
      .join(", ")}`,
  );
}
console.log(
  `✓ contrast-check: all ${checked} token contrast checks pass — WCAG 2.2 AA text pairs (${AA_NORMAL}:1) for the neutral core, the secondary-ink sweep and the four status families; WCAG 1.4.11 (${AA_NONTEXT}:1) for the focus ring, the sole-cue control boundary (FOC-17), the text-entry focus border and its rest < hover < focus order, the checked fill, switch on vs off, 8 chart hues, ${STAGE_TOKENS.length} stage hues, the comparison and unknown inks, and ${TAG_HUES.length} tag hues; surface steps (OKLCH ΔL ≥ ${TONE_STEP_MIN} by tone or an edge ≥ ${EDGE_STEP_MIN} from both sides; state fills ≥ ${STATE_STEP_MIN}, in order) with every ink on every tone and fill; seven accent themes; media chrome and desktop glass inks at the AA text floor; both themes, fail-closed on missing tokens`,
);
