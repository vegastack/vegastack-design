// @vegastack agent-face@0.166.1 sha256-51CzTwDuyP8pJclR7qLWPvnnhs62oVypw1agnuJJmb4=

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  facePreset,
  FACE_PALETTE_IDS,
  FACE_PRESET_IDS,
  FACE_PALETTES,
  type FacePalette,
  type FacePreset,
  type FacePresetDef,
} from "@/lib/agent-face-spec";
import { faceNameHash } from "@/lib/agent-face-anchor";

/**
 * What an agent is doing, as its face shows it. `idle` ready · `thinking` working out a plan ·
 * `working` using a tool · `writing` the answer is arriving · `needs-you` waiting on a person ·
 * `replied` finished with something new to read · `failed` stuck · `scheduled` asleep until its
 * next run · `paused` turned off.
 */
export type FaceState =
  | "idle"
  | "thinking"
  | "working"
  | "writing"
  | "needs-you"
  | "replied"
  | "failed"
  | "scheduled"
  | "paused";

/** An agent's face: a preset character in a palette. Stored with the agent. */
export interface AgentFaceSpec {
  v: 1;
  preset: FacePreset;
  palette: FacePalette;
}

/** Props accepted by `AgentFace`. */
export interface AgentFaceProps extends Omit<
  React.ComponentProps<"svg">,
  "children" | "ref"
> {
  /**
   * The agent's face; none picks one from `name` (`agentFaceFor`), so an agent is never blank.
   * @default undefined
   */
  face?: AgentFaceSpec | null;
  /** The agent's name: picks a face when it has none. @default "" */
  name?: string;
  /** What it is doing. @default "idle" */
  state?: FaceState;
  /** Its size in CSS pixels. It draws the Mini below 40 and the Pebble from 40. */
  size: number;
  /**
   * Whether it moves. Pass `true` only where the person is looking at that agent (its chat, its
   * page header, its hover card, quick ask); everywhere else the still pose still shows the state.
   * Reduced motion always gets the still pose. @default false
   */
  motion?: boolean;
  /**
   * The colour of the surface beneath, for the cut-out behind a cue or badge and the halo in a
   * stack. @default "var(--background)"
   */
  ring?: string;
  /**
   * A 2px halo in this colour round the Mini's own silhouette, for an overlapping stack (pass the
   * surface colour). @default undefined
   */
  halo?: string;
  /**
   * What a screen reader hears, such as "Scout, agent, thinking". Pass `""` when the words beside
   * it say it (the face is then hidden from assistive technology).
   * @default undefined
   */
  label?: string;
  /**
   * Whether a working or thinking face draws its own presence dot. `AgentActivity` passes `false`:
   * it places the dot itself, outside the lazily loaded face, so the dot is in the server HTML.
   * @default true
   */
  presence?: boolean;
}

/**
 * `agentFaceFor` — an agent's face: its own, else one picked from its name, so an agent with no
 * stored face still has a stable one.
 *
 * @example agentFaceFor({ name: "Scout" }) // { v: 1, preset: "…", palette: "…" }
 */
export function agentFaceFor(person: {
  name: string;
  face?: AgentFaceSpec | null;
}): AgentFaceSpec {
  if (person.face) return person.face;
  const h = faceNameHash(person.name);
  return {
    v: 1,
    preset: FACE_PRESET_IDS[h % FACE_PRESET_IDS.length]!,
    palette: FACE_PALETTE_IDS[(h >>> 5) % FACE_PALETTE_IDS.length]!,
  };
}

/** The short word for each state, as a label or badge writes it. */
export const FACE_STATE_LABELS: Record<FaceState, string> = {
  idle: "Ready",
  thinking: "Thinking",
  working: "Working",
  writing: "Writing",
  "needs-you": "Needs you",
  replied: "Replied",
  failed: "Couldn't finish",
  scheduled: "Scheduled",
  paused: "Paused",
};

const R = 35;
const CX = 50;
const CY = 49;
/** The cue slot: on the head's top-right shoulder, cut out of it by a ring, so it reads as part of the face. */
const MX = CX + R * 0.8;
const MY = CY - R * 0.82;
/** A cue grows out of the head's shoulder. */
const CUE_ORIGIN = {
  transformOrigin: `${CX + R * 0.6}px ${CY - R * 0.6}px`,
} as const;
/**
 * The Pebble's frame: an 80-unit window round the body, so the body fills about 88% of the box,
 * as a person's circle does at the same size step (no container: the face is the avatar). The
 * floating shadow, a ring's ends and a cue may reach past it (`overflow-visible`).
 */
const PEBBLE_FRAME = [10, 9, 80] as const;
const PEBBLE_BOX = PEBBLE_FRAME.join(" ") + " 80";
const PEBBLE_ZOOM = 100 / 80;
const BODY_ORIGIN = { transformOrigin: `${CX}px ${CY + R}px` } as const;
/** The small form's body moves pivot on the bottom of its box. */
const MINI_ORIGIN = { transformOrigin: "50px 96px" } as const;
const n2 = (v: number) => Math.round(v * 100) / 100;

const paletteOf = (id: FacePalette) =>
  FACE_PALETTES.find((p) => p.id === id) ?? FACE_PALETTES[0]!;

/** How far a state fades the body toward grey (0 = not at all): Glass's colours and every palette's. */
const fadeOf = (state: FaceState) =>
  state === "paused"
    ? 0.86
    : state === "failed"
      ? 0.5
      : state === "scheduled"
        ? 0.35
        : 0;

/** The palette as CSS custom properties, faded toward grey when the agent can't act. */
function paletteVars(
  id: FacePalette,
  state: FaceState,
  seed: number,
): React.CSSProperties {
  const pal = paletteOf(id);
  const k = fadeOf(state);
  const grey = (key: "a" | "b" | "deep") =>
    pal.dark ? `var(--face-grey-ink-${key})` : `var(--face-grey-${key})`;
  const inkK = pal.dark
    ? state === "paused"
      ? 1
      : state === "failed"
        ? 0.45
        : 0
    : k;
  const tone = (key: "a" | "b" | "deep") => {
    const base = `var(--face-${id}-${key})`;
    return inkK
      ? `color-mix(in oklab, ${base}, ${grey(key)} ${n2(inkK * 100)}%)`
      : base;
  };
  const markK = state === "paused" || state === "failed" ? k : 0;
  return {
    "--fa": tone("a"),
    "--fb": tone("b"),
    "--fd": tone("deep"),
    "--fm": markK
      ? `color-mix(in oklab, var(--face-${id}-mark), var(--face-grey-b) ${n2(markK * 100)}%)`
      : `var(--face-${id}-mark)`,
    "--fi": `var(--face-${id}-ink)`,
    // Paused features: the ink 40% toward the body, solid (`Face` swaps it in for `--fi`).
    ...(state === "paused" && {
      "--fs": `color-mix(in oklab, var(--face-${id}-ink), var(--fb) 40%)`,
    }),
    "--face-seed": seed,
  } as React.CSSProperties;
}

/** A stable small number per preset, so blinks and glances don't march in step down a list. */
const seedOf = (face: AgentFaceSpec) =>
  ([...face.preset].reduce((s, c) => s + c.charCodeAt(0), 0) +
    face.palette.length) %
  5;

function roundRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  rt: number,
  rb: number,
) {
  rt = Math.min(rt, w / 2, h / 2);
  rb = Math.min(rb, w / 2, h / 2);
  return `M${n2(x + rt)} ${n2(y)}H${n2(x + w - rt)}A${n2(rt)} ${n2(rt)} 0 0 1 ${n2(x + w)} ${n2(y + rt)}V${n2(y + h - rb)}A${n2(rb)} ${n2(rb)} 0 0 1 ${n2(x + w - rb)} ${n2(y + h)}H${n2(x + rb)}A${n2(rb)} ${n2(rb)} 0 0 1 ${n2(x)} ${n2(y + h - rb)}V${n2(y + rt)}A${n2(rt)} ${n2(rt)} 0 0 1 ${n2(x + rt)} ${n2(y)}Z`;
}
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M${n2(cx + Math.cos(a0) * r)} ${n2(cy + Math.sin(a0) * r)}A${n2(r)} ${n2(r)} 0 0 1 ${n2(cx + Math.cos(a1) * r)} ${n2(cy + Math.sin(a1) * r)}`;
const sparklePath = (x: number, y: number, s: number) =>
  `M${n2(x)} ${n2(y - s)}Q${n2(x)} ${n2(y)} ${n2(x + s)} ${n2(y)}Q${n2(x)} ${n2(y)} ${n2(x)} ${n2(y + s)}Q${n2(x)} ${n2(y)} ${n2(x - s)} ${n2(y)}Q${n2(x)} ${n2(y)} ${n2(x)} ${n2(y - s)}Z`;

// ---------- the face: eyes, brows, mouth ----------
interface FaceGeometry {
  def: FacePresetDef;
  state: FaceState;
  size: number;
  motion: boolean;
  dark: boolean;
  /** The top layer's sideways offset (stacks slide), in units. */
  dx?: number;
  /** Drawn small (below 40px): bolder eyes, no brows, a mouth only from 24px. */
  mini?: number;
}

/** The farthest the eyes' idle glance, thinking drift, working scan and writing read move them sideways. */
const EYE_TRAVEL: Partial<Record<FaceState, number>> = {
  idle: 2.1,
  thinking: 1.4,
  working: 3.1,
  writing: 2.8,
};
/** The farthest they move up or down (the glance and drift's small lift). */
const EYE_RISE = 0.6;
/** `v` within [lo, hi]; the middle when the range is empty. */
const fitIn = (v: number, lo: number, hi: number) =>
  lo > hi ? (lo + hi) / 2 : Math.min(Math.max(v, lo), hi);

/**
 * The expression grammar: thinking looks up toward its cue; working narrows and scans; writing
 * looks down along the line and talks; needs-you looks straight at the person with raised brows;
 * replied smiles with its eyes; failed worries; scheduled sleeps; paused is a flat line.
 */
function Face({ def, state, size, motion, dark, dx = 0, mini }: FaceGeometry) {
  // Small, the eyes sit centred on the silhouette (a cube's side face or a stack's top layer would
  // put them on an edge), at a size and spacing that still read.
  const E = mini
    ? {
        x: 0,
        y: Math.min(Math.max(def.eye.y, -0.2), 0.26),
        sep: Math.max(def.eye.sep, 0.22),
        s: Math.max(def.eye.s, 0.85),
      }
    : def.eye;
  const round = def.eyes === "round";
  const boost = mini ? (mini < 24 ? 1.45 : 1.3) : 1;
  let ew = R * (round ? 0.19 : 0.15) * E.s * boost;
  let eh = R * (round ? 0.2 : 0.3) * E.s * boost;
  let lx = 0;
  let ly = 0;
  let lid = 0;
  let open = 1;
  let kind: "open" | "happy" | "closed" | "line" = "open";
  let brows: "up" | "worry" | null = null;
  let shine = true;
  switch (state) {
    case "thinking":
      // Looks up and over at its thought; the near eye squints, its brow lifts: "hmm".
      lx = 0.15;
      ly = -0.18;
      lid = 0.1;
      break;
    case "working":
      // Heads down, focused: lids low, eyes scanning the work.
      lx = 0.02;
      ly = 0.04;
      ly = 0.08;
      lid = 0.46;
      ew *= 1.14;
      shine = false;
      break;
    case "writing":
      // Looks down along the line it is writing; the mouth talks.
      lx = -0.04;
      ly = 0.17;
      lid = 0.3;
      ew *= 1.08;
      shine = false;
      break;
    case "needs-you":
      ew *= 1.08;
      eh *= 1.12;
      brows = "up";
      break;
    case "replied":
      kind = "happy";
      break;
    case "failed":
      open = 0.62;
      ly = 0.06;
      brows = "worry";
      shine = false;
      break;
    case "scheduled":
      kind = "closed";
      break;
    case "paused":
      kind = "line";
      break;
  }
  const lw = Math.max((1.1 * 100) / size, R * 0.062 * E.s);
  const sep = E.sep * R * (mini ? 1.08 : 1);
  const showBrows = !!brows && size >= 40 && !mini;
  const hasMouth =
    !(mini && mini < 24) &&
    (state === "writing" ||
      state === "thinking" ||
      state === "working" ||
      state === "needs-you" ||
      state === "failed" ||
      ((def.mouth || state === "replied") &&
        (kind === "open" || kind === "happy")));
  let cx = (E.x + lx) * R + CX + dx;
  let cy = (E.y + ly) * R + CY;
  /** How much of the eyes' glance, scan or read travel fits on this face (1 = all of it). */
  let room = 1;
  /** The features' scale, below 1 only where the face area can't hold them at full size. */
  let fit = 1;
  if (!mini) {
    // Keep the features on the face: the state's look moves the eye centre only as far as the
    // preset's face area (generated per preset) holds the eyes, brows, mouth and eye motion.
    const F = def.pebble.face;
    const half =
      sep +
      Math.max(
        ew * 0.6,
        showBrows ? ew : 0,
        kind === "happy" || kind === "closed" ? ew * 0.88 : 0,
      ) +
      lw / 2;
    const up =
      Math.max(
        eh / 2,
        showBrows
          ? brows === "worry"
            ? eh * 0.98
            : eh * 0.5 + R * 0.12 * E.s
          : 0,
      ) +
      lw / 2 +
      EYE_RISE;
    // The mouth's lowest point below its line `my` (each state's shape, below).
    const mouthDrop =
      R *
      E.s *
      (state === "writing"
        ? 0.078
        : state === "replied"
          ? 0.062
          : state === "needs-you"
            ? 0.036
            : state === "failed"
              ? 0.03
              : state === "thinking"
                ? 0.02
                : state === "working"
                  ? 0
                  : 0.032);
    const down = Math.max(
      (hasMouth ? eh * 0.62 + R * 0.12 * E.s + mouthDrop : 0) + lw / 2,
      eh / 2 + lw / 2 + EYE_RISE,
    );
    // Floored to the precision it is written at, so the rounded scale still fits.
    fit = Math.min(
      1,
      Math.floor(
        Math.min(
          (F.bottom - F.top) / (up + down),
          (F.right - F.left) / (2 * half),
        ) * 100,
      ) / 100,
    );
    cy = fitIn(cy, F.top + up * fit, F.bottom - down * fit);
    const travel = motion ? (EYE_TRAVEL[state] ?? 0) : 0;
    const lo = F.left + half * fit;
    const hi = F.right - half * fit;
    if (hi - lo >= 2 * travel) cx = fitIn(cx, lo + travel, hi - travel);
    else {
      cx = fitIn(cx, lo, hi);
      room = Math.max(0, Math.min(cx - lo, hi - cx)) / travel;
    }
  }
  const eyesOrigin = { transformOrigin: `${n2(cx)}px ${n2(cy)}px` };
  const eyeMotion = motion
    ? state === "idle"
      ? "motion-face-glance"
      : state === "thinking"
        ? "motion-face-drift"
        : state === "working"
          ? "motion-face-scan"
          : state === "writing"
            ? "motion-face-read"
            : undefined
    : undefined;
  const blinks =
    motion &&
    kind === "open" &&
    (state === "idle" ||
      state === "thinking" ||
      state === "needs-you" ||
      state === "writing");

  const eyes = [-1, 1].map((sx) => {
    const ex = cx + sx * sep;
    if (kind === "open") {
      const full = Math.max(eh * open, lw);
      const h = Math.max(full * (1 - lid), lw);
      const top = cy - full / 2 + (full - h);
      const rr = Math.min(ew, h) / 2;
      return (
        <g key={sx}>
          <path
            d={roundRectPath(
              ex - ew / 2,
              top,
              ew,
              h,
              lid > 0.05 ? rr * 0.35 : rr,
              rr,
            )}
          />
          {shine && size >= 48 && open > 0.6 && !dark ? (
            <circle
              cx={n2(ex - ew * 0.14)}
              cy={n2(top + h * 0.26)}
              r={n2(ew * 0.2)}
              fill="var(--face-highlight)"
              fillOpacity={0.88}
            />
          ) : null}
        </g>
      );
    }
    if (kind === "happy")
      return (
        <path
          key={sx}
          d={arcPath(
            ex,
            cy + eh * 0.25,
            ew * 0.88,
            Math.PI * 1.15,
            Math.PI * 1.85,
          )}
          fill="none"
          stroke="var(--fi)"
          strokeWidth={n2(lw * 1.15)}
        />
      );
    if (kind === "closed")
      return (
        <path
          key={sx}
          d={arcPath(
            ex,
            cy - eh * 0.15,
            ew * 0.8,
            Math.PI * 0.15,
            Math.PI * 0.85,
          )}
          fill="none"
          stroke="var(--fi)"
          strokeWidth={n2(lw)}
        />
      );
    return (
      <path
        key={sx}
        d={`M${n2(ex - ew * 0.55)} ${n2(cy)}H${n2(ex + ew * 0.55)}`}
        fill="none"
        stroke="var(--fi)"
        strokeWidth={n2(lw)}
      />
    );
  });

  const browPaths =
    brows && showBrows
      ? [-1, 1].map((sx) => {
          const ex = cx + sx * sep;
          const d =
            brows === "worry"
              ? `M${n2(ex + sx * ew * 1.0)} ${n2(cy - eh * 0.72)}L${n2(ex - sx * ew * 0.7)} ${n2(cy - eh * 0.98)}`
              : arcPath(
                  ex,
                  cy - eh * 0.5 - R * 0.12 * E.s + ew * 0.9,
                  ew * 0.95,
                  Math.PI * 1.28,
                  Math.PI * 1.72,
                );
          return <path key={sx} d={d} />;
        })
      : null;

  // The mouth sits under the eyes' centre, sized so it never reads as a nose.
  const my = cy + eh * 0.62 + R * 0.12 * E.s;
  const mw = R * 0.075 * E.s;
  let mouth: React.ReactNode = null;
  // (`hasMouth` above mirrors these branches for the face-area fit.)
  if (state === "writing")
    mouth = (
      <path
        d={roundRectPath(
          cx - mw,
          my - R * 0.012,
          mw * 2,
          R * 0.09 * E.s,
          R * 0.045 * E.s,
          R * 0.045 * E.s,
        )}
        stroke="none"
        fill="var(--fi)"
        className={motion ? "motion-face-mouth" : undefined}
        style={{ transformOrigin: `${n2(cx)}px ${n2(my - R * 0.012)}px` }}
      />
    );
  else if (state === "thinking")
    mouth = (
      <path
        d={`M${n2(cx - mw * 0.15)} ${n2(my + R * 0.005)}Q${n2(cx + mw * 0.55)} ${n2(my + R * 0.035 * E.s)} ${n2(cx + mw * 1.2)} ${n2(my - R * 0.025 * E.s)}`}
      />
    );
  else if (state === "working")
    mouth = <path d={`M${n2(cx - mw * 0.6)} ${n2(my)}H${n2(cx + mw * 0.6)}`} />;
  else if (state === "needs-you")
    mouth = (
      <path
        d={arcPath(
          cx,
          my - R * 0.035 * E.s,
          mw * 0.95,
          Math.PI * 0.2,
          Math.PI * 0.8,
        )}
      />
    );
  else if (state === "failed")
    mouth = (
      <path
        d={arcPath(
          cx,
          my + R * 0.075 * E.s,
          mw,
          Math.PI * 1.22,
          Math.PI * 1.78,
        )}
      />
    );
  else if (
    (def.mouth || state === "replied") &&
    (kind === "open" || kind === "happy")
  )
    mouth = (
      <path
        d={arcPath(
          cx,
          my - R * 0.04 * E.s,
          mw * (state === "replied" ? 1.35 : 0.95),
          Math.PI * 0.18,
          Math.PI * 0.82,
        )}
      />
    );

  if (mini && mini < 24) mouth = null;
  return (
    <g
      data-slot="agent-face-features"
      fill="var(--fi)"
      stroke="var(--fi)"
      strokeWidth={n2(lw)}
      strokeLinecap="round"
      strokeLinejoin="round"
      // Paused softens the features with a solid ink (the ink 40% toward the body), never a see-through layer.
      style={
        state === "paused"
          ? ({
              "--fi": "var(--fs)",
            } as React.CSSProperties)
          : undefined
      }
      transform={
        fit < 1
          ? `translate(${n2(cx)} ${n2(cy)}) scale(${n2(fit)}) translate(${n2(-cx)} ${n2(-cy)})`
          : undefined
      }
    >
      <g
        className={eyeMotion}
        style={
          room < 1
            ? { ...eyesOrigin, ["--face-room" as string]: n2(room) }
            : eyesOrigin
        }
      >
        <g
          className={cn(motion && "motion-face-change-eyes")}
          style={eyesOrigin}
        >
          <g
            className={blinks ? "motion-face-blink" : undefined}
            style={eyesOrigin}
            stroke="none"
          >
            {eyes}
          </g>
        </g>
      </g>
      {browPaths ? (
        <g fill="none" strokeWidth={n2(lw * 0.85)}>
          {browPaths}
        </g>
      ) : null}
      {mouth ? <g fill="none">{mouth}</g> : null}
    </g>
  );
}

// ---------- the soft material ----------
interface ShadeProps {
  id: string;
  d: string;
  state: FaceState;
  motion: boolean;
  pal: (typeof FACE_PALETTES)[number];
  /** Fill stops; defaults to the palette (`--fa`, `--fb`, `--fd`). */
  a?: string;
  b?: string;
  deep?: string;
  /** Centre and radius of this part, for the light and vignette. */
  cx?: number;
  cy?: number;
  r?: number;
  rim?: number;
  /** Drawn inside the clip, under the light (a prism's faces, a gem's facets). */
  inner?: React.ReactNode;
  /** The state's moving light inside (only the main body draws it). */
  effects?: boolean;
  light?: number;
}

function Shade({
  id,
  d,
  state,
  motion,
  pal,
  a = "var(--fa)",
  b = "var(--fb)",
  deep = "var(--fd)",
  cx = CX,
  cy = CY,
  r = R,
  rim = 1,
  inner,
  effects = true,
  light = 1,
}: ShadeProps) {
  const dark = !!pal.dark;
  const glass = !!pal.glass;
  const neutral = glass || pal.id === "mist";
  const hiAlpha =
    light * (dark ? 0.2 : glass ? 0.7 : state === "replied" ? 0.72 : 0.58);
  const speed =
    state === "working"
      ? "4.5s"
      : state === "thinking"
        ? "7s"
        : state === "idle" || state === "replied"
          ? "12s"
          : "20s";
  // Glass fades like every other palette: its three colours mix toward the light-to-deep greys
  // by the state's amount, so a paused or failed Glass stays a solid grey body on any surface.
  const fade = fadeOf(state);
  const glassStops = [
    "var(--face-grey-a)",
    "color-mix(in oklab, var(--face-grey-a), var(--face-grey-b))",
    "var(--face-grey-b)",
  ].map((grey, i) =>
    fade
      ? `color-mix(in oklab, var(--face-glass-${i + 1}), ${grey} ${n2(fade * 100)}%)`
      : `var(--face-glass-${i + 1})`,
  );
  const glowColor = neutral && !dark ? "var(--fm)" : "var(--face-highlight)";
  const glowAlpha = dark ? 0.22 : neutral ? 0.32 : 0.75;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={d} />
        </clipPath>
        <linearGradient
          id={`${id}-g`}
          gradientUnits="userSpaceOnUse"
          x1={n2(cx - r * 0.8)}
          y1={n2(cy - r)}
          x2={n2(cx + r * 0.8)}
          y2={n2(cy + r)}
        >
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        {glass ? (
          <linearGradient
            id={`${id}-i`}
            gradientUnits="userSpaceOnUse"
            x1={n2(cx - r)}
            y1={n2(cy - r * 1.6)}
            x2={n2(cx + r)}
            y2={n2(cy + r * 1.6)}
          >
            {glassStops.map((c, i) => (
              <stop key={i} offset={i / 2} stopColor={c} />
            ))}
          </linearGradient>
        ) : null}
        <radialGradient id={`${id}-h`}>
          <stop
            offset="0"
            stopColor="var(--face-highlight)"
            stopOpacity={n2(hiAlpha)}
          />
          <stop offset="1" stopColor="var(--face-highlight)" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={`${id}-v`}
          gradientUnits="userSpaceOnUse"
          cx={n2(cx - r * 0.15)}
          cy={n2(cy - r * 0.25)}
          r={n2(r * 1.4)}
        >
          <stop offset="0.32" stopColor={deep} stopOpacity="0" />
          <stop
            offset="1"
            stopColor={deep}
            stopOpacity={glass ? 0.18 : dark ? 0.6 : 0.42}
          />
        </radialGradient>
        {effects && state === "thinking" ? (
          <radialGradient id={`${id}-t`}>
            <stop offset="0" stopColor={glowColor} stopOpacity={glowAlpha} />
            <stop offset="1" stopColor={glowColor} stopOpacity="0" />
          </radialGradient>
        ) : null}
        {effects && state === "working" ? (
          <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={glowColor} stopOpacity="0" />
            <stop
              offset="0.5"
              stopColor={glowColor}
              stopOpacity={dark ? 0.45 : neutral ? 0.22 : 0.5}
            />
            <stop offset="1" stopColor={glowColor} stopOpacity="0" />
          </linearGradient>
        ) : null}
        {effects && state === "needs-you" ? (
          <radialGradient id={`${id}-w`}>
            <stop
              offset="0"
              stopColor="var(--face-highlight)"
              stopOpacity={dark ? 0.24 : 0.45}
            />
            <stop
              offset="1"
              stopColor="var(--face-highlight)"
              stopOpacity="0"
            />
          </radialGradient>
        ) : null}
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect
          x="-50"
          y="-50"
          width="200"
          height="200"
          fill={`url(#${id}-${glass ? "i" : "g"})`}
        />
        {inner}
        {state !== "paused" ? (
          <ellipse
            cx={n2(cx - r * 0.36)}
            cy={n2(cy - r * 0.46)}
            rx={n2(r * (state === "replied" ? 1.15 : 1))}
            ry={n2(r * (state === "replied" ? 1.15 : 1))}
            fill={`url(#${id}-h)`}
            className={motion ? "motion-face-light" : undefined}
            style={{ ["--face-light-speed" as string]: speed }}
          />
        ) : null}
        <rect x="-50" y="-50" width="200" height="200" fill={`url(#${id}-v)`} />
        {effects && state === "thinking" ? (
          <g
            style={{
              transformOrigin: `${n2(cx)}px ${n2(cy - r * 0.04)}px`,
              transform: "scaleY(0.71)",
            }}
          >
            <g
              className={motion ? "motion-face-orbit" : undefined}
              style={{ transformOrigin: `${n2(cx)}px ${n2(cy - r * 0.04)}px` }}
            >
              <circle
                cx={n2(cx + r * 0.45)}
                cy={n2(cy - r * 0.04)}
                r={n2(r * 0.55)}
                fill={`url(#${id}-t)`}
              />
            </g>
          </g>
        ) : null}
        {effects && state === "working" ? (
          <rect
            x={n2(cx - r * 2.5)}
            y={n2(cy - r * 1.6)}
            width={n2(r * 0.9)}
            height={n2(r * 3.2)}
            fill={`url(#${id}-s)`}
            transform={`rotate(24 ${n2(cx)} ${n2(cy)})`}
            className={motion ? "motion-face-sheen" : undefined}
            opacity={motion ? 1 : 0}
          />
        ) : null}
        {effects && state === "writing" && motion ? (
          <rect
            x="-50"
            y="-50"
            width="200"
            height="200"
            fill="var(--face-highlight)"
            opacity={0}
            className="motion-face-flash"
          />
        ) : null}
        {effects && state === "needs-you" ? (
          <circle
            cx={n2(cx + r * 0.55)}
            cy={n2(cy - r * 0.55)}
            r={n2(r * 0.95)}
            fill={`url(#${id}-w)`}
            className={motion ? "motion-face-warm" : undefined}
          />
        ) : null}
        {state === "scheduled" ? (
          <rect
            x="-50"
            y="-50"
            width="200"
            height="200"
            fill={deep}
            fillOpacity={0.12}
          />
        ) : null}
      </g>
      <path
        d={d}
        fill="none"
        clipPath={`url(#${id}-c)`}
        strokeWidth={n2(r * (glass ? 0.16 : 0.12))}
        stroke={
          glass
            ? "var(--face-highlight)"
            : dark
              ? "var(--fm)"
              : "var(--face-highlight)"
        }
        strokeOpacity={n2((glass ? 0.6 : dark ? 0.32 : 0.26) * rim)}
      />
      {neutral ? (
        // A near-white body (Mist, Glass) takes a hairline edge, the input ink a step toward the
        // text ink, so it holds its silhouette on a light page and stays a faint line on a dark one.
        <path
          data-slot="agent-face-edge"
          d={d}
          fill="none"
          stroke="color-mix(in oklab, var(--input), var(--foreground) 18%)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </g>
  );
}

// ---------- the ring (Orbit, Moon box) ----------
function Ring({
  part,
  ring,
  state,
  motion,
  id,
}: {
  part: "back" | "front";
  ring: NonNullable<FacePresetDef["pebble"]["ring"]>;
  state: FaceState;
  motion: boolean;
  id: string;
}) {
  const { rx, ry, tilt } = ring;
  const grey = state === "paused" || state === "failed";
  const d =
    part === "back"
      ? `M${n2(CX - rx)} ${CY}A${rx} ${ry} 0 0 1 ${n2(CX + rx)} ${CY}`
      : `M${n2(CX + rx)} ${CY}A${rx} ${ry} 0 0 1 ${n2(CX - rx)} ${CY}`;
  const orbit = `path("M${n2(CX + rx)} ${CY}A${rx} ${ry} 0 1 1 ${n2(CX - rx)} ${CY}A${rx} ${ry} 0 1 1 ${n2(CX + rx)} ${CY}")`;
  const moving = state === "working" || state === "thinking";
  return (
    <g transform={`rotate(${tilt} ${CX} ${CY})`}>
      {part === "back" ? (
        <defs>
          <linearGradient
            id={`${id}-r`}
            gradientUnits="userSpaceOnUse"
            x1={n2(CX - rx)}
            y1="0"
            x2={n2(CX + rx)}
            y2="0"
          >
            <stop
              offset="0"
              stopColor={grey ? "var(--face-grey-b)" : "var(--face-ring-a)"}
            />
            <stop
              offset="1"
              stopColor={grey ? "var(--face-grey-deep)" : "var(--face-ring-b)"}
            />
          </linearGradient>
          <radialGradient id={`${id}-m`} cx="0.4" cy="0.4">
            <stop offset="0" stopColor="var(--face-highlight)" />
            <stop offset="1" stopColor="var(--fm)" />
          </radialGradient>
        </defs>
      ) : null}
      <path
        d={d}
        fill="none"
        stroke={`url(#${id}-r)`}
        strokeWidth={n2(R * 0.085)}
        strokeLinecap="round"
      />
      {moving && motion ? (
        <circle
          r={n2(R * 0.1)}
          fill={`url(#${id}-m)`}
          className="motion-face-moon"
          style={
            {
              offsetPath: orbit,
              offsetRotate: "0deg",
              "--face-orbit-speed": state === "working" ? "2.6s" : "6.3s",
              "--face-moon-a": part === "front" ? 1 : 0,
              "--face-moon-b": part === "front" ? 0 : 1,
            } as React.CSSProperties
          }
        />
      ) : null}
    </g>
  );
}

// ---------- the cue slot ----------
function Cue({
  state,
  ring,
  motion,
  uid = "c",
  dark = false,
  neutral = false,
}: {
  state: FaceState;
  ring: string;
  motion: boolean;
  uid?: string;
  /** A dark palette (Ink): its thought is a light cloud, never dark smoke. */
  dark?: boolean;
  /**
   * A near-white palette (Mist, Glass): on a light page its thought takes a deeper edge so the
   * white cloud doesn't vanish into the page; on a dark page it already stands out.
   */
  neutral?: boolean;
}) {
  const hw = R * 0.07;
  const mc = "var(--fm)";
  // The cue is made of the face's own material: lit from the top left, like the body.
  const lit = `url(#${uid}-cue)`;
  const litDefs = (
    <defs>
      <radialGradient id={`${uid}-cue`} cx="0.36" cy="0.3" r="0.8">
        <stop
          offset="0"
          style={{
            stopColor:
              "color-mix(in oklab, var(--fm), var(--face-highlight) 40%)",
          }}
        />
        <stop offset="0.55" style={{ stopColor: "var(--fm)" }} />
        <stop
          offset="1"
          style={{ stopColor: "color-mix(in oklab, var(--fm), var(--fd) 45%)" }}
        />
      </radialGradient>
      <radialGradient id={`${uid}-cloud`} cx="0.4" cy="0.3" r="0.85">
        <stop
          offset="0"
          style={{
            stopColor: dark
              ? "color-mix(in oklab, var(--fa), var(--face-highlight) 88%)"
              : "color-mix(in oklab, var(--fa), var(--face-highlight) 30%)",
          }}
        />
        <stop
          offset="0.6"
          style={{
            stopColor: dark
              ? "color-mix(in oklab, var(--fa), var(--face-highlight) 72%)"
              : "var(--fa)",
          }}
        />
        <stop
          offset="1"
          style={{
            stopColor: dark
              ? "color-mix(in oklab, var(--fb), var(--face-highlight) 56%)"
              : neutral
                ? "light-dark(color-mix(in oklab, var(--fb), var(--fd) 55%), var(--fb))"
                : "var(--fb)",
          }}
        />
      </radialGradient>
    </defs>
  );
  switch (state) {
    case "thinking": {
      // A thought: a soft cloud of its own material, joined to the head by two rising beads.
      const lobes: [number, number, number][] = [
        [-0.17, 0.03, 0.145],
        [-0.02, -0.085, 0.19],
        [0.16, -0.02, 0.155],
        [0.02, 0.085, 0.135],
      ];
      const ox = MX + R * 0.12;
      const oy = MY - R * 0.12;
      const beads: [number, number, number][] = [
        [-0.12, 0.26, 0.045],
        [-0.04, 0.12, 0.07],
      ];
      return (
        <g data-slot="agent-face-cue" data-cue="thought">
          {litDefs}
          {beads.map(([dx, dy, r], k) => (
            <circle
              key={`hb${k}`}
              cx={n2(MX + dx * R)}
              cy={n2(MY + dy * R)}
              r={n2(R * r + hw * 0.5)}
              fill={ring}
            />
          ))}
          {lobes.map(([dx, dy, r], k) => (
            <circle
              key={`h${k}`}
              cx={n2(ox + dx * R)}
              cy={n2(oy + dy * R)}
              r={n2(R * r + hw * 0.5)}
              fill={ring}
            />
          ))}
          {beads.map(([dx, dy, r], k) => (
            <circle
              key={`b${k}`}
              cx={n2(MX + dx * R)}
              cy={n2(MY + dy * R)}
              r={n2(R * r)}
              fill={`url(#${uid}-cloud)`}
              className={motion ? "motion-face-float" : undefined}
              style={{
                transformOrigin: `${n2(MX + dx * R)}px ${n2(MY + dy * R)}px`,
                ["--face-dot" as string]: k,
              }}
            />
          ))}
          <g
            className={motion ? "motion-face-float" : undefined}
            style={{
              transformOrigin: `${n2(ox)}px ${n2(oy + R * 0.1)}px`,
              ["--face-dot" as string]: 2,
            }}
          >
            {lobes.map(([dx, dy, r], k) => (
              <circle
                key={`r${k}`}
                cx={n2(ox + dx * R)}
                cy={n2(oy + dy * R)}
                r={n2(R * r + R * 0.025)}
                fill={
                  neutral && !dark
                    ? "light-dark(color-mix(in oklab, var(--fd) 95%, transparent), color-mix(in oklab, var(--fm) 45%, transparent))"
                    : "var(--fm)"
                }
                fillOpacity={neutral && !dark ? undefined : 0.45}
              />
            ))}
            {lobes.map(([dx, dy, r], k) => (
              <circle
                key={k}
                cx={n2(ox + dx * R)}
                cy={n2(oy + dy * R)}
                r={n2(R * r)}
                fill={`url(#${uid}-cloud)`}
              />
            ))}
            <ellipse
              cx={n2(ox - R * 0.06)}
              cy={n2(oy - R * 0.11)}
              rx={n2(R * 0.09)}
              ry={n2(R * 0.04)}
              fill="var(--face-highlight)"
              fillOpacity={0.5}
            />
          </g>
        </g>
      );
    }
    case "working": {
      // A gear in neutral ink on its shoulder: it is doing something.
      const teeth = 8;
      const ro = R * 0.28;
      const ri = R * 0.21;
      const tw = Math.PI / teeth / 1.6;
      let d = "";
      for (let k = 0; k < teeth; k++) {
        const a = (k * Math.PI * 2) / teeth;
        const pts: [number, number][] = [
          [ri, a - tw * 1.35],
          [ro, a - tw * 0.8],
          [ro, a + tw * 0.8],
          [ri, a + tw * 1.35],
        ];
        d += pts
          .map(
            ([r, t], i) =>
              `${k === 0 && i === 0 ? "M" : "L"}${n2(MX + Math.cos(t) * r)} ${n2(MY + Math.sin(t) * r)}`,
          )
          .join("");
        const nt = ((k + 1) * Math.PI * 2) / teeth - tw * 1.35;
        d += `A${n2(ri)} ${n2(ri)} 0 0 1 ${n2(MX + Math.cos(nt) * ri)} ${n2(MY + Math.sin(nt) * ri)}`;
      }
      d += "Z";
      const hole = R * 0.075;
      const holeD = `M${n2(MX - hole)} ${n2(MY)}a${n2(hole)} ${n2(hole)} 0 1 0 ${n2(hole * 2)} 0a${n2(hole)} ${n2(hole)} 0 1 0 ${n2(-hole * 2)} 0Z`;
      return (
        <g data-slot="agent-face-cue" data-cue="gear">
          {litDefs}
          <g
            className={motion ? "motion-face-orbit" : undefined}
            style={
              {
                transformOrigin: `${n2(MX)}px ${n2(MY)}px`,
                "--face-orbit-speed": "3.2s",
              } as React.CSSProperties
            }
          >
            <path
              d={d}
              fill={ring}
              stroke={ring}
              strokeWidth={n2(hw)}
              strokeLinejoin="round"
            />
            {/* Neutral ink (R15 v3): the gear says what kind of work, never presence or the
                palette's bright hue; the corner dot is the face's one presence mark. */}
            <path
              d={d + holeD}
              fill="var(--muted-foreground)"
              fillRule="evenodd"
            />
          </g>
        </g>
      );
    }
    case "writing": {
      // A speech bubble of its own material, its tail toward the mouth, the words arriving in ink.
      const w = R * 0.8;
      const h = R * 0.46;
      const x0 = MX - w / 2;
      const y0 = MY - h / 2;
      const tail = `M${n2(x0 + w * 0.18)} ${n2(y0 + h * 0.8)}L${n2(x0 - R * 0.06)} ${n2(y0 + h + R * 0.14)}L${n2(x0 + w * 0.42)} ${n2(y0 + h * 0.92)}Z`;
      return (
        <g data-slot="agent-face-cue" data-cue="speech">
          {litDefs}
          <g
            stroke={ring}
            strokeWidth={n2(hw)}
            strokeLinejoin="round"
            fill={ring}
          >
            <rect
              x={n2(x0)}
              y={n2(y0)}
              width={n2(w)}
              height={n2(h)}
              rx={n2(h / 2)}
            />
            <path d={tail} />
          </g>
          <path d={tail} fill="var(--fb)" />
          <rect
            x={n2(x0)}
            y={n2(y0)}
            width={n2(w)}
            height={n2(h)}
            rx={n2(h / 2)}
            fill={lit}
          />
          {[0, 1, 2].map((k) => (
            <circle
              key={k}
              cx={n2(MX + (k - 1) * w * 0.26)}
              cy={MY}
              r={n2(h * 0.13)}
              fill={
                dark ? "color-mix(in oklab, var(--fm), black 70%)" : "var(--fi)"
              }
              className={motion ? "motion-face-type" : undefined}
              style={{ ["--face-dot" as string]: k }}
            />
          ))}
        </g>
      );
    }
    case "needs-you": {
      const segs: [number, number, number, number][] = [
        [-0.12, 0.08, -0.03, -0.18],
        [0.06, 0.16, 0.28, 0.02],
        [0.1, 0.32, 0.3, 0.32],
      ];
      const d = segs
        .map(
          ([x1, y1, x2, y2]) =>
            `M${n2(MX + x1 * R)} ${n2(MY + y1 * R)}L${n2(MX + x2 * R)} ${n2(MY + y2 * R)}`,
        )
        .join("");
      return (
        <g
          data-slot="agent-face-cue"
          data-cue="ticks"
          className={motion ? "motion-face-flare" : undefined}
          style={{
            transformOrigin: `${n2(MX - R * 0.1)}px ${n2(MY + R * 0.2)}px`,
          }}
          fill="none"
          strokeLinecap="round"
        >
          <path d={d} stroke={ring} strokeWidth={n2(R * 0.085 + hw * 1.2)} />
          <path d={d} stroke="var(--foreground)" strokeWidth={n2(R * 0.085)} />
        </g>
      );
    }
    case "replied": {
      const s = R * 0.2;
      return (
        <g data-slot="agent-face-cue" data-cue="sparkle">
          <path d={sparklePath(MX, MY, s + hw)} fill={ring} />
          <path
            d={sparklePath(MX, MY, s)}
            fill={mc}
            className={motion ? "motion-face-twinkle" : undefined}
            style={{ transformOrigin: `${n2(MX)}px ${n2(MY)}px` }}
          />
          <path
            d={sparklePath(MX + R * 0.25, MY + R * 0.24, s * 0.42)}
            fill={mc}
            fillOpacity={0.7}
            className={motion ? "motion-face-twinkle" : undefined}
            style={{
              transformOrigin: `${n2(MX + R * 0.25)}px ${n2(MY + R * 0.24)}px`,
              ["--face-dot" as string]: 1,
            }}
          />
          <path
            d={sparklePath(MX - R * 0.2, MY - R * 0.18, s * 0.3)}
            fill={mc}
            fillOpacity={0.55}
            className={motion ? "motion-face-twinkle" : undefined}
            style={{
              transformOrigin: `${n2(MX - R * 0.2)}px ${n2(MY - R * 0.18)}px`,
              ["--face-dot" as string]: 2,
            }}
          />
        </g>
      );
    }
    case "failed": {
      const r = R * 0.25;
      return (
        <g data-slot="agent-face-cue" data-cue="alert">
          <circle cx={MX} cy={MY} r={n2(r + hw * 0.7)} fill={ring} />
          <circle cx={MX} cy={MY} r={n2(r)} fill="var(--destructive)" />
          <Bang x={MX} y={MY} r={r} />
        </g>
      );
    }
    case "scheduled":
      return (
        <g
          data-slot="agent-face-cue"
          data-cue="sleep"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {[0, 1].map((k) => {
            const s = R * (k ? 0.2 : 0.28);
            const x = MX - R * 0.22 + k * R * 0.26;
            const y = MY + R * 0.12 - k * R * 0.3;
            const d = `M${n2(x)} ${n2(y)}h${n2(s)}l${n2(-s)} ${n2(s)}h${n2(s)}`;
            return (
              <g
                key={k}
                className={motion ? "motion-face-rise" : undefined}
                style={{ ["--face-dot" as string]: k }}
              >
                <path d={d} stroke={ring} strokeWidth={n2(R * 0.075 + hw)} />
                <path
                  d={d}
                  stroke="var(--muted-foreground)"
                  strokeWidth={n2(R * 0.075)}
                />
              </g>
            );
          })}
        </g>
      );
    case "paused": {
      const r = R * 0.24;
      return (
        <g data-slot="agent-face-cue" data-cue="pause">
          {[-1, 1].map((s) => (
            <rect
              key={s}
              x={n2(MX + R * 0.12 + s * r * 0.3 - r * 0.12)}
              y={n2(MY - R * 0.06 - r * 0.42)}
              width={n2(r * 0.24)}
              height={n2(r * 0.84)}
              rx={n2(r * 0.12)}
              fill="var(--muted-foreground)"
              stroke={ring}
              strokeWidth={n2(hw * 0.8)}
              paintOrder="stroke"
            />
          ))}
        </g>
      );
    }
    default:
      return null;
  }
}

function Bang({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g fill="var(--destructive-foreground)">
      <rect
        x={n2(x - r * 0.13)}
        y={n2(y - r * 0.58)}
        width={n2(r * 0.26)}
        height={n2(r * 0.68)}
        rx={n2(r * 0.13)}
      />
      <circle cx={x} cy={n2(y + r * 0.45)} r={n2(r * 0.15)} />
    </g>
  );
}

// ---------- the presence dot (every form: working and thinking only) ----------
// R14/R15: only a working or thinking agent carries a mark at its face's bottom-end corner — one
// 6px presence dot with a surface-coloured gap, the Mini and the Pebble alike (D3: "one periwinkle
// corner dot"). Idle, needs you, done and failed carry none: needs you is the still Hand and its
// words in the row, done settles still. `box` is the form's viewBox: its origin and its side.
function Badge({
  state,
  size,
  ring,
  box = [0, 0, 100],
  presence = true,
}: {
  state: FaceState;
  size: number;
  ring: string;
  box?: readonly [number, number, number];
  presence?: boolean;
}) {
  if (!presence || (state !== "working" && state !== "thinking")) return null;
  const [x0, y0, side] = box;
  const k = side / size;
  const rpx = Math.min(3, size * 0.12);
  const r = rpx * k;
  const gap = Math.max(1.5, size * 0.03) * k;
  const inset = (3 * side) / 100;
  const x = x0 + side - r - inset;
  const y = y0 + side - r - inset;
  return (
    <g data-slot="agent-face-badge" data-badge={state}>
      <circle cx={n2(x)} cy={n2(y)} r={n2(r + gap)} fill={ring} />
      <circle cx={n2(x)} cy={n2(y)} r={n2(r)} fill="var(--presence)" />
    </g>
  );
}

// ---------- the Pebble ----------
function Pebble({
  def,
  pal,
  state,
  size,
  motion,
  ring,
  uid,
}: {
  def: FacePresetDef;
  pal: (typeof FACE_PALETTES)[number];
  state: FaceState;
  size: number;
  motion: boolean;
  ring: string;
  uid: string;
}) {
  const body = def.pebble;
  const working = state === "working";
  const bodyMotion = motion ? BODY_MOTION[state] : undefined;
  // The still pose of each state (a tilt for thinking and failed).
  const pose =
    state === "thinking"
      ? "rotate(3deg)"
      : state === "failed"
        ? "rotate(-4.6deg) scale(1.01, 0.97)"
        : state === "paused"
          ? "scale(1, 0.985)"
          : undefined;
  const shapeMotion =
    motion && working
      ? def.motion === "spin"
        ? "motion-face-wobble"
        : def.motion === "rock"
          ? "motion-face-rock"
          : undefined
      : undefined;
  const faceInner = body.faces ? (
    <g>
      {body.faces.map((f, i) => (
        <path
          key={i}
          d={f.d}
          fill={
            f.tone === "shade" || f.tone === "facet-shade"
              ? "var(--face-shadow)"
              : "var(--face-highlight)"
          }
          fillOpacity={
            f.tone === "light"
              ? pal.glass
                ? 0.38
                : pal.dark
                  ? 0.1
                  : 0.26
              : f.tone === "shade"
                ? 0.1
                : f.tone === "facet-light"
                  ? 0.12
                  : 0.22
          }
        />
      ))}
    </g>
  ) : undefined;
  const topLayer = body.layers?.[body.layers.length - 1];
  const topIndex = (body.layers?.length ?? 1) - 1;
  const cueShape =
    motion && working && def.motion === "slide"
      ? "motion-face-slide"
      : shapeMotion;
  return (
    <>
      {/* the floating shadow */}
      <defs>
        <radialGradient id={`${uid}-f`}>
          <stop
            offset="0"
            stopColor={pal.dark ? "var(--face-shadow)" : "var(--fb)"}
            stopOpacity={pal.dark ? 0.55 : 0.38}
          />
          <stop offset="1" stopColor="var(--fb)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx={CX}
        cy={n2(CY + R * 1.13)}
        rx={n2(R * 0.85)}
        ry={n2(R * 0.85 * 0.17)}
        fill={`url(#${uid}-f)`}
      />
      <g
        key={state}
        className={motion ? "motion-face-change" : undefined}
        style={BODY_ORIGIN}
      >
        <g className={bodyMotion} style={BODY_ORIGIN}>
          <g
            className={
              state === "replied" && motion ? "motion-face-joy" : undefined
            }
            style={BODY_ORIGIN}
          >
            <g style={{ ...BODY_ORIGIN, transform: pose }}>
              {body.ring ? (
                <Ring
                  part="back"
                  ring={body.ring}
                  state={state}
                  motion={motion}
                  id={uid}
                />
              ) : null}
              <g
                className={shapeMotion}
                style={{ transformOrigin: `${CX}px ${CY}px` }}
              >
                {body.layers ? (
                  body.layers.map((L, i) => {
                    // One palette throughout: a lower disc steps deeper, a lifted one lighter.
                    const a = L.shade
                      ? `color-mix(in oklab, var(--fa), var(--fb) ${n2(L.shade * 100)}%)`
                      : L.lift
                        ? `color-mix(in oklab, var(--fa), var(--face-highlight) ${n2(L.lift * 100)}%)`
                        : "var(--fa)";
                    const slides = motion && working && def.motion === "slide";
                    return (
                      <g
                        key={i}
                        className={slides ? "motion-face-slide" : undefined}
                        style={{ ["--face-layer" as string]: i }}
                      >
                        {i > 0 ? (
                          <ellipse
                            cx={L.cx}
                            cy={n2(L.cy + L.ry * 0.55)}
                            rx={n2(L.rx * 0.95)}
                            ry={n2(L.ry * 0.3)}
                            fill="var(--fd)"
                            fillOpacity={0.22}
                          />
                        ) : null}
                        <Shade
                          id={`${uid}-l${i}`}
                          d={L.d}
                          state={state}
                          motion={motion}
                          pal={pal}
                          a={a}
                          cx={L.cx}
                          cy={L.cy}
                          r={L.rx}
                          rim={0.6}
                          effects={i === body.layers!.length - 1}
                        />
                        {i === body.layers!.length - 1 ? (
                          <Face
                            def={def}
                            state={state}
                            size={size * PEBBLE_ZOOM}
                            motion={motion}
                            dark={!!pal.dark}
                          />
                        ) : null}
                      </g>
                    );
                  })
                ) : (
                  <Shade
                    id={`${uid}-b`}
                    d={body.d!}
                    state={state}
                    motion={motion}
                    pal={pal}
                    inner={faceInner}
                  />
                )}
              </g>
              {body.ball ? (
                <g
                  className={
                    motion && working ? "motion-face-bounce" : undefined
                  }
                >
                  <Shade
                    id={`${uid}-o`}
                    d={`M${n2(body.ball.cx - body.ball.r)} ${body.ball.cy}a${body.ball.r} ${body.ball.r} 0 1 0 ${n2(body.ball.r * 2)} 0a${body.ball.r} ${body.ball.r} 0 1 0 ${n2(-body.ball.r * 2)} 0Z`}
                    state={
                      state === "thinking" || state === "working"
                        ? "idle"
                        : state
                    }
                    motion={false}
                    pal={pal}
                    a="color-mix(in oklab, var(--fa), var(--face-highlight) 12%)"
                    cx={body.ball.cx}
                    cy={body.ball.cy}
                    r={body.ball.r}
                    effects={false}
                  />
                </g>
              ) : null}
              {!topLayer ? (
                <g
                  className={shapeMotion}
                  style={{ transformOrigin: `${CX}px ${CY}px` }}
                >
                  <Face
                    def={def}
                    state={state}
                    size={size * PEBBLE_ZOOM}
                    motion={motion}
                    dark={!!pal.dark}
                  />
                </g>
              ) : null}
              {body.ring ? (
                <Ring
                  part="front"
                  ring={body.ring}
                  state={state}
                  motion={motion}
                  id={uid}
                />
              ) : null}
              {/* The cue rides with whatever moves the face: the pose, the shape's rock or wobble,
                  and a stack's top layer as it slides. */}
              <g
                className={cueShape}
                style={{
                  transformOrigin: `${CX}px ${CY}px`,
                  ["--face-layer" as string]: topIndex,
                }}
              >
                <g
                  className={motion ? "motion-face-pop" : undefined}
                  style={CUE_ORIGIN}
                >
                  <Cue
                    state={state}
                    ring={ring}
                    motion={motion}
                    uid={uid}
                    dark={!!pal.dark}
                    neutral={!!pal.neutral}
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </>
  );
}

// ---------- the Mini ----------
/**
 * The Mini's silhouette: its own path, or the Pebble body's path scaled by `k` round (`ox`, `oy`)
 * to the 100-unit box's centre (the spec stores that fit, not a second copy of the path).
 */
function dotPath(def: FacePresetDef): string {
  if (def.dot.d) return def.dot.d;
  const [k, ox, oy] = def.dot.fit;
  const x = (v: string) => n2(50 + (+v - ox) * k);
  const y = (v: string) => n2(50 + (+v - oy) * k);
  const tokens = (def.pebble.d ?? "").match(/[MLAZ]|-?\d*\.?\d+/g) ?? [];
  const out: string[] = [];
  for (let i = 0; i < tokens.length;) {
    const t = tokens[i++]!;
    if (t === "M" || t === "L")
      out.push(`${t}${x(tokens[i++]!)} ${y(tokens[i++]!)}`);
    else if (t === "A") {
      const rx = n2(+tokens[i++]! * k);
      const ry = n2(+tokens[i++]! * k);
      const [rot, large, sweep] = [tokens[i++], tokens[i++], tokens[i++]];
      out.push(
        `A${rx} ${ry} ${rot} ${large} ${sweep} ${x(tokens[i++]!)} ${y(tokens[i++]!)}`,
      );
    } else if (t === "Z") out.push("Z");
  }
  return out.join("");
}

/** Each state's body move. */
const BODY_MOTION: Partial<Record<FaceState, string>> = {
  idle: "motion-face-breathe",
  thinking: "motion-face-ponder",
  working: "motion-face-bob",
  writing: "motion-face-talk",
  "needs-you": "motion-face-hop",
  replied: "motion-face-sway",
  scheduled: "motion-face-doze",
};

function Mini({
  def,
  pal,
  state,
  size,
  motion,
  ring,
  uid,
  presence,
}: {
  def: FacePresetDef;
  pal: (typeof FACE_PALETTES)[number];
  state: FaceState;
  size: number;
  motion: boolean;
  ring: string;
  uid: string;
  presence: boolean;
}) {
  // Below 40px: the same character, its own silhouette and its own eyes and mouth, drawn bolder.
  // While it is busy it keeps the Pebble's body rhythm, smaller (only where `motion` is on).
  const [k, ox, oy] = def.dot.fit;
  const busy = motion
    ? (
        {
          thinking: "motion-face-ponder",
          working: "motion-face-bob",
          writing: "motion-face-talk",
        } as Partial<Record<FaceState, string>>
      )[state]
    : undefined;
  return (
    <>
      <g
        key={state}
        className={motion ? "motion-face-change" : undefined}
        style={MINI_ORIGIN}
      >
        <g className={busy} style={MINI_ORIGIN}>
          <Shade
            id={`${uid}-d`}
            d={dotPath(def)}
            state={state}
            motion={motion}
            pal={pal}
            cx={50}
            cy={50}
            r={46}
            effects={false}
          />
          <g
            transform={`translate(50 50) scale(${n2(k)}) translate(${n2(-ox)} ${n2(-oy)})`}
          >
            <Face
              def={def}
              state={state}
              size={size * k}
              motion={motion}
              dark={!!pal.dark}
              mini={size}
            />
          </g>
        </g>
      </g>
      <Badge state={state} size={size} ring={ring} presence={presence} />
    </>
  );
}

/**
 * An agent's face (operator, 27-11-2026): one of 18 preset characters in one of 9 palettes, the
 * one way every surface draws an agent — agents are no longer hexagons. From 40px it is the
 * **Pebble**, a soft character with eyes, a mouth and a cue beside its head; below 40px it is the
 * **Mini**, the same character in its own silhouette with its own eyes and mouth drawn bolder
 * and no badge (a working agent's presence dot is `AgentActivity`'s). The face shows nine states (`FaceState`): motion means busy, the cue's
 * colour says who acts next (the agent's colour: it's busy; ink: you — COL-25 amended, never amber; blue: something new;
 * red: it's stuck; grey: not running), and grey means it can't act.
 *
 * Server-safe and CSS only: every animation is a `motion-face-*` utility that starts and ends on
 * the still pose, so `motion={false}` and reduced motion both show the still face. Pass `motion`
 * only where the person is looking at that agent.
 *
 * @example
 * <AgentFace face={{ v: 1, preset: "squish", palette: "violet" }} size={64} state="thinking" motion label="Scout, agent, thinking" />
 *
 * @example
 * <AgentFace face={{ v: 1, preset: "nut", palette: "orange" }} size={20} state="needs-you" label="" />
 */
function AgentFace({
  face: faceProp,
  name = "",
  state = "idle",
  size,
  motion = false,
  ring = "var(--background)",
  halo,
  label,
  presence = true,
  className,
  style,
  ...props
}: AgentFaceProps) {
  const uid = `af${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const face = agentFaceFor({ name, face: faceProp });
  const def = facePreset(face.preset);
  const pal = paletteOf(face.palette);
  const mini = size < 40;
  const named = Boolean(label);
  return (
    <svg
      data-slot="agent-face"
      data-form={mini ? "mini" : "pebble"}
      data-state={state}
      data-preset={def.id}
      data-palette={pal.id}
      viewBox={mini ? "0 0 100 100" : PEBBLE_BOX}
      width={size}
      height={size}
      role={named ? "img" : undefined}
      aria-label={named ? label : undefined}
      aria-hidden={named ? undefined : true}
      focusable="false"
      className={cn("shrink-0 overflow-visible select-none", className)}
      // Its size inline: a button sizes an unsized svg inside it (`[&_svg]:size-4`), and a face
      // must stay the size it was asked for wherever it sits.
      style={{
        width: size,
        height: size,
        ...paletteVars(pal.id, state, seedOf(face)),
        ...style,
      }}
      {...props}
    >
      {halo && mini ? (
        <path
          d={dotPath(def)}
          fill="none"
          stroke={halo}
          strokeWidth={n2(((2 * 100) / size) * 2)}
          strokeLinejoin="round"
        />
      ) : null}
      {mini ? (
        <Mini
          def={def}
          pal={pal}
          state={state}
          size={size}
          motion={motion}
          ring={ring}
          uid={uid}
          presence={presence}
        />
      ) : (
        <>
          <Pebble
            def={def}
            pal={pal}
            state={state}
            size={size}
            motion={motion}
            ring={ring}
            uid={uid}
          />
          <Badge
            state={state}
            size={size}
            ring={ring}
            box={PEBBLE_FRAME}
            presence={presence}
          />
        </>
      )}
    </svg>
  );
}

export { AgentFace };
