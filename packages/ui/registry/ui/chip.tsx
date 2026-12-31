// @vegastack chip@0.239.0 sha256-iWNZfSyy9y1DWsYzI6HxBw0/EZ5ayxi2AFAUgzVq/NY=

"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { Sparkles, X } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";

/* ------------------------------------------------------------------------------------------------
 * Chip — THE pill primitive (audit 2026-09-07, B5-03 / 04-cross-cutting §1).
 *
 * Before this file there were four recipes for "a labelled, optionally removable pill": `Tag`
 * (a `::before` hit area on a bare button), `FilterChip` (a real 24px box with twenty lines of
 * margin arithmetic explaining itself), `ComboboxChip` + `ComboboxChipRemove` (a bare 16px box with
 * NO hit-area expansion at all — a WCAG 2.5.8 failure), and ChipInput's chip. They disagreed on
 * height, radius, rest fill and — the part that actually hurt users — on how big the remove control
 * was. All four now compose this one primitive through Base UI `render`, so the geometry, the
 * hover/pressed grammar and the 24px remove target are spelled exactly once.
 *
 * `Badge bordered` deliberately did NOT fold in: a Badge is the STATUS voice (semantic intent, never
 * removable), a Chip is the LABEL/SELECTION voice. Same shape, different job.
 * ----------------------------------------------------------------------------------------------*/

/**
 * Chip hues — the decorative `--tag-*` palette (ten hues and gray, COL-29) plus the neutral chip. Decorative labelling
 * only; a status signal is `Badge`'s job.
 */
export type ChipHue =
  | "neutral"
  | "blue"
  | "cyan"
  | "green"
  | "lime"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "magenta"
  | "purple"
  | "gray";

/** The two chip tiers. */
export type ChipSize = "sm" | "md";

/**
 * The chromatic hue formula (both themes, AA-gated in `contrast-check.mjs`): `tag-{hue}-subtle`
 * fill + `tag-{hue}-text` ink + a hairline of the hue's ink at 50%. The neutral chip takes the
 * neutral surfaces instead — `muted` at rest, `accent` when `active` — so an applied filter reads
 * as a selection without borrowing a hue.
 *
 * Static class literals per hue, so the Tailwind scanner sees every string.
 */
const HUE_CLASSES: Record<ChipHue, string> = {
  neutral: "border-border bg-muted text-foreground",
  blue: "border-tag-blue-text/50 bg-tag-blue-subtle text-tag-blue-text",
  cyan: "border-tag-cyan-text/50 bg-tag-cyan-subtle text-tag-cyan-text",
  green: "border-tag-green-text/50 bg-tag-green-subtle text-tag-green-text",
  lime: "border-tag-lime-text/50 bg-tag-lime-subtle text-tag-lime-text",
  yellow: "border-tag-yellow-text/50 bg-tag-yellow-subtle text-tag-yellow-text",
  orange: "border-tag-orange-text/50 bg-tag-orange-subtle text-tag-orange-text",
  red: "border-tag-red-text/50 bg-tag-red-subtle text-tag-red-text",
  pink: "border-tag-pink-text/50 bg-tag-pink-subtle text-tag-pink-text",
  magenta:
    "border-tag-magenta-text/50 bg-tag-magenta-subtle text-tag-magenta-text",
  purple: "border-tag-purple-text/50 bg-tag-purple-subtle text-tag-purple-text",
  gray: "border-tag-gray-text/50 bg-tag-gray-subtle text-tag-gray-text",
};

/** The neutral chip's selected fill — `accent`, the same surface every selection takes. */
const ACTIVE_NEUTRAL = "border-border bg-accent text-foreground";

/**
 * Two tiers only. `sm` (28px) is the INLINE tag tier — Tag, ChipInput's chips, Combobox's selected
 * values; `md` (32px) is the standalone control tier — a toolbar's applied filters, which sit in a
 * row of 32px controls and must line up with them.
 *
 * With a remove control the end padding is asymmetric on purpose: the control is a real 24×24 box
 * (WCAG 2.5.8), so the trailing edge only needs the gap left over after it, while the leading edge
 * carries the label's own optical padding. Without one the label sits centred, the same padding on
 * both sides.
 *
 * The height is a FLOOR (`min-h-*`), not a fixed box. A chip is one line by its own
 * `whitespace-nowrap`, so it measures exactly 28 / 32px — but a squeezed DataList releases the text
 * in its cells, and a label wrapped inside a fixed `h-7` spilled out of the pill (review round 4).
 * With a floor the pill grows around the wrapped label instead.
 */
const SIZE_CLASSES: Record<ChipSize, string> = {
  sm: "min-h-7 gap-1 px-2 text-xs font-medium has-data-[slot=chip-remove]:pe-0.5 [&_svg:not([class*='size-'])]:size-3",
  md: "min-h-8 gap-1 px-2.5 text-sm font-medium has-data-[slot=chip-remove]:pe-1 [&_svg:not([class*='size-'])]:size-3.5",
};

/**
 * What the chip holds. `default` — a label (a tag, a filter, a selected value). The three field
 * looks hold a field's value in a composer's chip row (New task: Place · Assignee · Due · More;
 * `ComposerChipRow`), each usually a picker's trigger: `value` — the value as it was filled;
 * `placeholder` — no value yet, the field's name muted; `suggested` — a value VegaStack proposed,
 * marked with a sparkle until the person keeps or changes it.
 */
export type ChipVariant = "default" | "value" | "placeholder" | "suggested";

/** The 13/20 field type (`text-small`, TYP-21). */
const SMALL_TYPE = "text-small";

/**
 * A field chip (`value`, `placeholder`, `suggested`): the soft neutral wash with no edge, the
 * `rounded-segment` corner (a dialog's corner less its padding), a 6 px gap to its glyph. As a
 * picker's trigger it takes the hover wash, and a deeper one while its picker is open.
 */
const FIELD =
  "rounded-segment border-transparent bg-foreground/5 font-normal text-foreground aria-haspopup:hover:bg-foreground/8 aria-expanded:bg-foreground/10";
const FIELD_SIZE: Record<ChipSize, string> = {
  sm: cn(
    "min-h-7 gap-1.5 px-2.5 has-data-[slot=chip-remove]:pe-0.5 [&_svg:not([class*='size-'])]:size-3.5",
    SMALL_TYPE,
  ),
  md: "min-h-8 gap-1.5 px-3 text-sm has-data-[slot=chip-remove]:pe-1 [&_svg:not([class*='size-'])]:size-4",
};

/** Props accepted by `Chip`. */
export interface ChipProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /**
   * Decorative hue from the tag palette. Never a status signal — that is `Badge`.
   * @default 'neutral'
   */
  hue?: ChipHue;
  /**
   * What the chip holds: a label (`default`), or a field's `value`, `placeholder` or
   * `suggested` value in a composer's chip row. The field looks are neutral; `hue` is ignored.
   * @default 'default'
   */
  variant?: ChipVariant;
  /**
   * Tier. `sm` is the inline tag tier (28px); `md` is the standalone control tier (32px)
   * that lines up with Buttons and Inputs.
   * @default 'sm'
   */
  size?: ChipSize;
  /**
   * Marks the chip as an applied selection — the neutral chip takes `accent` instead of its
   * rest fill. Ignored for chromatic hues, whose tint already carries the meaning.
   * @default false
   */
  active?: boolean;
  /**
   * Render a remove affordance and call this when it is activated. The control is a real
   * 24×24 `Button size="icon-xs"`, never a pseudo-element hit area.
   * @default undefined
   */
  onRemove?: () => void;
  /**
   * Accessible name for the remove control. Always name what is being removed.
   * @default 'Remove'
   */
  removeLabel?: string;
  /**
   * Replace the rendered `<span>` via Base UI `render` composition — how `ComboboxChip`
   * puts this geometry on Base UI's own `Combobox.Chip`.
   * @default undefined
   */
  render?: useRender.RenderProp;
  /**
   * The chip's content, laid out as a flex row. A part that can grow unboundedly is the
   * caller's to wrap: `<span className="min-w-0 truncate">` — Chip cannot know which of
   * several children should give way.
   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * Slot marker, for wrappers that compose Chip and want their own generated registry slot.
   * @default 'chip'
   */
  "data-slot"?: string;
}

/**
 * `Chip` — one labelled pill, optionally removable. The primitive behind `Tag`, `FilterChip`,
 * `ComboboxChip` and ChipInput's chips.
 *
 * The chip itself is NOT interactive: it has no hover or pressed state, because nothing happens
 * when you click it. The remove control is the interactive part, and its wash and focus outline
 * come from the `ghost` `Button` it composes.
 *
 * @example
 * <Chip hue="blue" onRemove={() => remove("API")} removeLabel="Remove API">API</Chip>
 * @example
 * <Chip size="md" active onRemove={clearStatus} removeLabel="Remove Status filter">
 *   Status: Active
 * </Chip>
 * @example
 * <ComposerChipRow aria-label="Task details">
 *   <Chip variant="value" render={<PopoverTrigger />}><CalendarDays />Fri 11 Dec</Chip>
 *   <Chip variant="suggested" render={<PopoverTrigger />}>Orchid Hotels</Chip>
 *   <Chip variant="placeholder" render={<PopoverTrigger />}><Flag />Priority</Chip>
 * </ComposerChipRow>
 */
export function Chip({
  className,
  hue = "neutral",
  variant = "default",
  size = "sm",
  active = false,
  onRemove,
  removeLabel,
  render,
  children,
  ref,
  "data-slot": dataSlot,
  ...props
}: ChipProps) {
  return useRender({
    render: render ?? <span />,
    defaultTagName: "span",
    ref,
    props: {
      "data-slot": dataSlot ?? "chip",
      "data-hue": variant === "default" ? hue : undefined,
      "data-variant": variant,
      "data-size": size,
      "data-active": active ? "" : undefined,
      className: cn(
        "inline-flex w-fit max-w-full min-w-0 shrink-0 items-center rounded-chip border whitespace-nowrap",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        variant === "default"
          ? cn(
              SIZE_CLASSES[size],
              active && hue === "neutral" ? ACTIVE_NEUTRAL : HUE_CLASSES[hue],
            )
          : cn(
              FIELD_SIZE[size],
              FIELD,
              variant === "placeholder" && "text-muted-foreground",
            ),
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      ),
      children: (
        <>
          {children}
          {variant === "suggested" ? (
            <Sparkles
              role="img"
              aria-label="Suggested"
              data-slot="chip-suggested"
              className="size-3 text-tag-purple-text"
            />
          ) : null}
          {onRemove ? (
            <ChipRemove
              aria-label={removeLabel ?? "Remove"}
              onClick={onRemove}
            />
          ) : null}
        </>
      ),
      ...props,
    },
  });
}

/** Props accepted by `ChipRemove`. */
export type ChipRemoveProps = React.ComponentProps<typeof Button> & {
  /** Overridable slot marker, so a wrapper can rename the control it composes. */
  "data-slot"?: string;
};

/**
 * `ChipRemove` — the trailing `×` on a {@link Chip}. A ghost, 24×24 `Button size="icon-xs"` with the chip's own corner: the real
 * border box IS the WCAG 2.5.8 target, so no invisible `::before` expansion is involved and nothing
 * can clip it. Its corner is the chip's (`rounded-chip`, a circle at this size), which would cut the box's corners out of hit testing, so
 * an `::after` at `inset-0` — inside the border box, where a `<button>` does not clip it — keeps the
 * whole square hittable while the hover stays round. (`Tag`'s old pseudo-element hit area silently failed to expand anything at all —
 * Preflight's `appearance: button` clips generated content to a nested `<button>`'s own border box,
 * so the pseudo computed correctly but was never hit-testable.)
 *
 * Exported so a chip whose remove control belongs to another engine can wear this geometry through
 * `render` — that is exactly what `ComboboxChipRemove` does with Base UI's `Combobox.ChipRemove`.
 *
 * @example
 * <ChipRemove aria-label="Remove Design" onClick={remove} />
 * @example
 * <ChipRemove aria-label="Remove Design" render={<Combobox.ChipRemove />} />
 */
export function ChipRemove({
  className,
  children,
  "data-slot": dataSlot,
  ...props
}: ChipRemoveProps) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      data-slot={dataSlot ?? "chip-remove"}
      className={cn(
        "shrink-0 rounded-chip after:absolute after:inset-0",
        className,
      )}
      {...props}
    >
      {children ?? <X className="size-3" aria-hidden />}
    </Button>
  );
}

/** Props accepted by `ComposerChipRow`. */
export type ComposerChipRowProps = React.ComponentPropsWithRef<"div"> & {
  /**
   * Chips that don't fit go on to a next line (6 apart across, 8 between lines) instead of
   * scrolling sideways: for a row whose every chip must stay in view, such as what a reading
   * found. @default false
   */
  wrap?: boolean;
};

/**
 * `ComposerChipRow` — the row of field chips under a composer's title (New task: Place ·
 * Assignee · Due · More), 6 px apart, on one line unless `wrap`. A row too long for its width scrolls sideways under an edge
 * fade; with `wrap` its chips go on to a next line instead, nothing hidden. Name it (`aria-label`)
 * when the chips are the form's fields.
 *
 * @example
 * <ComposerChipRow aria-label="Task details">
 *   <Chip variant="value" render={<PopoverTrigger />}>Me</Chip>
 *   <Chip variant="placeholder" render={<PopoverTrigger />}>Due</Chip>
 * </ComposerChipRow>
 */
export function ComposerChipRow({
  className,
  wrap = false,
  ...props
}: ComposerChipRowProps) {
  return (
    <div
      role={
        props["aria-label"] || props["aria-labelledby"] ? "group" : undefined
      }
      data-slot="composer-chip-row"
      data-wrap={wrap || undefined}
      className={cn(
        wrap
          ? "relative flex min-w-0 flex-wrap items-center gap-1.5 gap-y-2"
          : "relative flex min-w-0 items-center gap-1.5 overflow-x-auto scrollbar-none scroll-fade-x",
        className,
      )}
      {...props}
    />
  );
}
