// @vegastack status-icon@0.166.1 sha256-QzRa2yPR8MIF5TVvtDIDlZg9Wa/JMmsm54McClA+TwI=

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";
import type { ChipHue } from "@/components/ui/chip";

/**
 * StatusIcon — a status drawn by its GROUP, in its option's hue (COL-30). A workspace names and
 * colours its own statuses; each belongs to one fixed group, and the group picks the glyph, so a
 * custom status shows its group's icon. A semantic key refines the glyph inside a group
 * (`in_review`, `duplicate`, `paused`).
 *
 * The glyphs follow Linear's workflow status set and are drawn here on a 16-unit grid rather than
 * taken from lucide, which ships no partial-fill pie (operator, 09-10-2026). Colour is conveyed
 * through `currentColor`: with `hue`, the option's tag ink (`text-tag-{hue}-text`, neutral →
 * `text-muted-foreground`); without it, the group's default ink: triage `text-tag-orange-text`;
 * backlog and every closed-not-done group `text-muted-foreground`; unstarted, open, new and planned
 * `text-foreground`; started and working `text-warning-text`; `in_review` `text-info-text`;
 * `paused` `text-muted-foreground`; completed, won, qualified and active `text-check`. The marks
 * drawn on a filled disc (check, cross, arrow) take `stroke-background`. `StatusGlyph` (chat states)
 * keeps COL-25 and is a different part.
 */
export const statusIconVariants = cva("inline-block shrink-0", {
  variants: {
    size: {
      xs: "size-3.5",
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
    },
  },
  defaultVariants: { size: "md" },
});

/** A status's group — the `status_group` values, every record kind's. */
export type StatusGroup =
  | "triage"
  | "backlog"
  | "unstarted"
  | "planned"
  | "started"
  | "completed"
  | "canceled"
  | "open"
  | "won"
  | "lost"
  | "new"
  | "working"
  | "qualified"
  | "disqualified"
  | "active"
  | "inactive";

/**
 * A status's semantic key — the `semantic_key` values. `in_review`, `duplicate` and `paused` draw
 * their own glyph; `won` and `other` draw their group's.
 */
export type StatusSemanticKey =
  "in_review" | "duplicate" | "paused" | "won" | "other";

type Glyph =
  | "backlog"
  | "todo"
  | "progress"
  | "review"
  | "done"
  | "canceled"
  | "duplicate"
  | "triage"
  | "planned"
  | "paused";

/** The glyph each group draws. */
const GROUP_GLYPH: Record<StatusGroup, Glyph> = {
  triage: "triage",
  backlog: "backlog",
  unstarted: "todo",
  open: "todo",
  new: "todo",
  planned: "planned",
  started: "progress",
  working: "progress",
  completed: "done",
  won: "done",
  qualified: "done",
  active: "done",
  canceled: "canceled",
  lost: "canceled",
  disqualified: "canceled",
  inactive: "canceled",
};

/** The glyph a semantic key draws in place of its group's. */
const KEY_GLYPH: Partial<Record<StatusSemanticKey, Glyph>> = {
  in_review: "review",
  duplicate: "duplicate",
  paused: "paused",
};

/** The ink of each drawing when no hue is given — the group's default. */
const GLYPH_INK: Record<Glyph, string> = {
  backlog: "text-muted-foreground",
  todo: "text-foreground",
  progress: "text-warning-text",
  review: "text-info-text",
  done: "text-check",
  canceled: "text-muted-foreground",
  duplicate: "text-muted-foreground",
  triage: "text-tag-orange-text",
  planned: "text-foreground",
  paused: "text-muted-foreground",
};

/** The ink of each hue. Static literals, so the Tailwind scanner sees every string. */
const HUE_INK: Record<ChipHue, string> = {
  neutral: "text-muted-foreground",
  blue: "text-tag-blue-text",
  cyan: "text-tag-cyan-text",
  green: "text-tag-green-text",
  lime: "text-tag-lime-text",
  yellow: "text-tag-yellow-text",
  orange: "text-tag-orange-text",
  red: "text-tag-red-text",
  pink: "text-tag-pink-text",
  magenta: "text-tag-magenta-text",
  purple: "text-tag-purple-text",
  gray: "text-tag-gray-text",
};

/** Default accessible label per group, used when no `label` is supplied. */
const GROUP_LABEL: Record<StatusGroup, string> = {
  triage: "Triage",
  backlog: "Backlog",
  unstarted: "Unstarted",
  planned: "Planned",
  started: "Started",
  completed: "Completed",
  canceled: "Canceled",
  open: "Open",
  won: "Won",
  lost: "Lost",
  new: "New",
  working: "Working",
  qualified: "Qualified",
  disqualified: "Disqualified",
  active: "Active",
  inactive: "Inactive",
};

/** Default accessible label of a semantic key that draws its own glyph. */
const KEY_LABEL: Partial<Record<StatusSemanticKey, string>> = {
  in_review: "In review",
  duplicate: "Duplicate",
  paused: "Paused",
};

/** The outline ring every open status shares: r 6, stroke 1.5, so its outer edge sits at 6.75. */
const ring = <circle cx="8" cy="8" r="6" />;
/** The filled disc of a closed status, the same 6.75 outer edge as the ring. */
const disc = (
  <circle cx="8" cy="8" r="6.75" fill="currentColor" stroke="none" />
);

/** A filled disc with a cross — a closed-and-not-done group. */
const canceled = (
  <>
    {disc}
    <path
      d="M5.75 5.75L10.25 10.25M10.25 5.75L5.75 10.25"
      className="stroke-background"
    />
  </>
);

/** Each drawing, inside a 16-unit viewBox. */
const GLYPH: Record<Glyph, React.ReactNode> = {
  // Ten equal dashes: `pathLength` 20 with a 1/1 dash array.
  backlog: <circle cx="8" cy="8" r="6" pathLength={20} strokeDasharray="1 1" />,
  todo: ring,
  progress: (
    <>
      {ring}
      <path
        d="M8 4.5A3.5 3.5 0 0 1 8 11.5Z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  review: (
    <>
      {ring}
      <path
        d="M8 8L8 4.5A3.5 3.5 0 1 1 4.5 8Z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  done: (
    <>
      {disc}
      <path d="M5.25 8.25L7.1 10L10.75 6" className="stroke-background" />
    </>
  ),
  canceled,
  duplicate: (
    <>
      {ring}
      <path d="M4.51 9.37L9.37 4.51M6.63 11.49L11.49 6.63" />
    </>
  ),
  triage: (
    <>
      {disc}
      <path
        d="M4.75 8H11.25M6.5 6.25L4.75 8L6.5 9.75M9.5 6.25L11.25 8L9.5 9.75"
        className="stroke-background"
      />
    </>
  ),
  // `backlog`'s ten dashes in body ink: decided, not started.
  planned: <circle cx="8" cy="8" r="6" pathLength={20} strokeDasharray="1 1" />,
  // The ring with two upright bars: on hold.
  paused: (
    <>
      {ring}
      <path d="M6.5 5.75V10.25M9.5 5.75V10.25" />
    </>
  ),
};

/** The groups whose statuses are ordered steps: their pie fills by a status's place. */
const ORDERED_GROUPS: ReadonlySet<StatusGroup> = new Set([
  "started",
  "working",
  "open",
]);

/**
 * How full an ordered status's pie is, by its place in its group: status `index` (0-based) of
 * `count` fills `(index + 1) / count`, and the last stops short of full at `1 − 1 / (2 × count)`,
 * so it never reads as done. A group of one fills half. Three statuses fill ⅓, ⅔ and ⅚; adding a
 * fourth recomputes every fill (¼, ½, ¾, ⅞).
 *
 * @example statusFillFraction(0, 3) // 1 / 3
 */
export function statusFillFraction(index: number, count: number): number {
  const n = Math.max(1, Math.floor(count));
  const i = Math.min(Math.max(0, Math.floor(index)), n - 1);
  return i === n - 1 ? 1 - 1 / (2 * n) : (i + 1) / n;
}

/** The pie of `fraction` of a 3.5-unit disc, clockwise from 12 o'clock. */
function piePath(fraction: number): string {
  const f = Math.min(Math.max(fraction, 0.02), 0.98);
  const angle = 2 * Math.PI * f;
  const x = Math.round((8 + 3.5 * Math.sin(angle)) * 1000) / 1000;
  const y = Math.round((8 - 3.5 * Math.cos(angle)) * 1000) / 1000;
  return `M8 8L8 4.5A3.5 3.5 0 ${f > 0.5 ? 1 : 0} 1 ${x} ${y}Z`;
}

/** Props accepted by `StatusIcon`. */
export interface StatusIconProps
  extends
    Omit<React.ComponentProps<"svg">, "color">,
    VariantProps<typeof statusIconVariants> {
  /**
   * The status's group. Picks the glyph:
   * - `triage` → filled disc with a left-right arrow
   * - `backlog` → dashed ring
   * - `unstarted`, `open`, `new` → empty ring
   * - `planned` → dashed ring in body ink
   * - `started`, `working` → ring with a half-filled pie
   * - `completed`, `won`, `qualified`, `active` → filled disc with a check
   * - `canceled`, `lost`, `disqualified`, `inactive` → filled disc with a cross
   */
  group: StatusGroup;
  /**
   * The status's semantic key. `in_review` draws the three-quarter pie, `duplicate` a ring with
   * two diagonal strokes, `paused` a ring with two upright bars; `won` and `other` keep the
   * group's glyph.
   * @default undefined
   */
  semanticKey?: StatusSemanticKey;
  /**
   * The status's workspace colour: the glyph takes `text-tag-{hue}-text` (`neutral` →
   * `text-muted-foreground`). Without it, the group's default ink.
   * @default undefined
   */
  hue?: ChipHue;
  /**
   * Its place in its group, 0-based, with `count`: an ordered group (`started`, `working`, and
   * `open` once it holds several statuses) fills its pie by place (`statusFillFraction`). Other
   * groups keep their fixed glyph.
   * @default undefined
   */
  index?: number;
  /**
   * How many statuses its group holds, with `index`.
   * @default undefined
   */
  count?: number;
  /**
   * A precomputed fill (0–1) for an ordered group's pie, in place of `index` and `count`.
   * @default undefined
   */
  fraction?: number;
  /**
   * Started and working only: spin the glyph. Leave it off in lists and boards, where many rows
   * would spin at once; turn it on for a single live item.
   * @default false
   */
  animated?: boolean;
  /**
   * Size variant: `xs` (14px), `sm` (16px), `md` (20px), `lg` (24px).
   * @default 'md'
   */
  size?: "xs" | "sm" | "md" | "lg";
  /**
   * Accessible label announced by assistive tech — pass the status's own name. Defaults to the
   * group's word (or In review, Duplicate, Paused for a semantic key). Pass an empty string to make
   * the icon decorative (`aria-hidden`) when adjacent text already names the status.
   * @default undefined
   */
  label?: string;
}

/**
 * `StatusIcon` — a status's glyph, chosen by its group (refined by its semantic key) and drawn in
 * its workspace colour. Each glyph is a 16-unit drawing in `currentColor` over a semantic or tag
 * token (no hardcoded colours).
 *
 * Accessible by default: it renders `role="img"` with an `aria-label` (the `label` prop, or the
 * group's word). When adjacent text already states the status, pass `label=""` to mark the icon
 * decorative (`aria-hidden`).
 *
 * Pure presentational and server-safe — no hooks, no `'use client'`. Forwards its ref to the
 * underlying `<svg>`.
 *
 * @example
 * <StatusIcon group="started" semanticKey="in_review" hue="purple" label="In review" />
 */
export function StatusIcon({
  className,
  group,
  semanticKey,
  hue,
  size = "md",
  label,
  animated = false,
  index,
  count,
  fraction: fractionProp,
  ref,
  children,
  ...props
}: StatusIconProps) {
  // An ordered group's place, when the host knows it: `open` only once it holds several statuses.
  const fraction =
    fractionProp ??
    (index !== undefined && count !== undefined
      ? group !== "open" || count > 1
        ? statusFillFraction(index, count)
        : undefined
      : undefined);
  const byPlace =
    fraction !== undefined &&
    ORDERED_GROUPS.has(group) &&
    semanticKey !== "paused" &&
    semanticKey !== "duplicate";
  const keyGlyph =
    (semanticKey && KEY_GLYPH[semanticKey]) || GROUP_GLYPH[group];
  // Drawn by place, a status keeps its own ink (In review stays `info-text`).
  const glyph = byPlace ? "progress" : keyGlyph;
  const spinning = glyph === "progress" && animated;
  const resolvedLabel =
    label ?? (semanticKey && KEY_LABEL[semanticKey]) ?? GROUP_LABEL[group];
  const decorative = resolvedLabel === "";
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-slot="status-icon"
      data-icon-tone=""
      data-group={group}
      data-semantic-key={semanticKey}
      data-hue={hue}
      data-size={size}
      data-fill={byPlace ? fraction : undefined}
      className={cn(
        statusIconVariants({ size }),
        hue ? HUE_INK[hue] : GLYPH_INK[keyGlyph],
        spinning && "animate-spin",
        className,
      )}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": resolvedLabel })}
      {...props}
    >
      {byPlace ? (
        <>
          {ring}
          <path d={piePath(fraction!)} fill="currentColor" stroke="none" />
        </>
      ) : (
        GLYPH[glyph]
      )}
      {children}
    </svg>
  );
}
