// @vegastack hero-panel@0.183.0 sha256-LgZL++j8TMaiVesy2B1At7ir61MBVTF29EtKQE6Z6JE=

import * as React from "react";
import { cn } from "@vegastack/design";

import {
  HeroSurface,
  type HeroSurfaceTone,
  type HeroSurfaceVariant,
} from "@/components/ui/hero-surface";

/* ------------------------------------------------------------------------------------------------
 * HeroPanel — the top of a start page (API-54; Regent operator 2026-12-16, Round 4 via
 * coordinator: "approved the 5 artifacts"): a headline, the prompt, and the real things you can
 * make rising out of the panel's bottom edge — a quote, a deal, a task list, a page, a chart — all
 * at one scale, overlapping a little, the centre one on top, cropped by the same edge.
 *
 * `neutral` (the default) is the surface tone with grain; `ink` is the ink panel with a faint
 * brand light from below (`stage-glow`), which falls back to the surface tone in dark. Any
 * `HeroSurface` ground (DS-2.27) works too, with its `tone`.
 *
 * `art` is the other way to fill the bottom edge: one 64px strip of what the module holds, for a
 * home that opens with a search field (Library). While someone searches, `searching` fades the
 * drawing and holds the ground still; the panel keeps its height, so nothing under it moves. One hero
 * per page, on a start page or a module's first-run home, never a record page. Server-safe: no
 * hooks of its own (`HeroSurface` is the client part).
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `HeroPanel`. */
export interface HeroPanelProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** The headline ("Make something that works for you"). */
  title: React.ReactNode;
  /** The prompt under the headline: a pill `InputGroup` or a `ChatComposer`. @default undefined */
  children?: React.ReactNode;
  /**
   * Up to five `HeroArtifact`s, left to right. The middle one sits highest and on top; under 1024px
   * the first steps out, and under 672px the last too.
   * @default undefined
   */
  artifacts?: readonly React.ReactNode[];
  /**
   * What peeks over the bottom edge in one strip 64px high, instead of `artifacts`: small tiles of
   * what the module holds, placed by you. Decorative.
   * @default undefined
   */
  art?: React.ReactNode;
  /**
   * Someone is typing in the prompt: the drawing fades and the ground holds still. The height stays.
   * @default false
   */
  searching?: boolean;
  /**
   * `neutral`: the surface with grain. `ink`: the ink panel with a faint brand light. Any other: that
   * `HeroSurface` ground.
   * @default "neutral"
   */
  variant?: "neutral" | "ink" | HeroSurfaceVariant;
  /** A `HeroSurface` ground's colour. @default "accent" */
  tone?: HeroSurfaceTone;
  /** The element the headline renders as, continuing the page's outline. @default "h1" */
  titleAs?: "h1" | "h2" | "h3" | "p";
}

/** The drawing leaves while someone searches; `data-searching` sits on the panel. */
const FADE =
  "transition-opacity duration-state ease-standard in-data-searching:opacity-0";

/** Each artifact's place in the row: tilt, drop and stacking, from the outside in. */
const PLACES = [
  "-rotate-3 translate-y-7 z-0 @max-5xl/hero:hidden",
  "rotate-2 translate-y-4 z-10",
  "-rotate-1 translate-y-1 z-20",
  "rotate-2 translate-y-4 z-10",
  "-rotate-2 translate-y-7 z-0 @max-2xl/hero:hidden",
] as const;

/**
 * `HeroPanel` — a headline, the prompt and real artifacts rising from the bottom edge.
 *
 * @example
 * <HeroPanel title="Make something that works for you" artifacts={[quote, deal, tasks, page, chart]}>
 *   <InputGroup shape="pill">…</InputGroup>
 * </HeroPanel>
 *
 * @example
 * // A module's home that opens with a search field
 * <HeroPanel variant="aurora" tone="lilac" titleAs="h2" title="What are you working on?" art={tiles} searching={query !== ""}>
 *   <InputGroup>…</InputGroup>
 * </HeroPanel>
 */
export function HeroPanel({
  title,
  children,
  artifacts,
  art,
  searching = false,
  variant = "neutral",
  tone = "accent",
  titleAs: TitleTag = "h1",
  className,
  ...props
}: HeroPanelProps) {
  const hero = variant !== "neutral" && variant !== "ink";
  const items = (artifacts ?? []).slice(0, 5);
  // Five fill the row from the outside in; fewer keep the middle places.
  const offset = Math.floor((5 - items.length) / 2);
  const rootClass = cn(
    "@container/hero relative flex flex-col items-center gap-5 overflow-hidden rounded-card px-6 pt-12 text-center",
    variant === "ink"
      ? "stage-glow bg-ink text-ink-foreground dark:bg-surface dark:text-foreground"
      : variant === "neutral"
        ? "surface-grain bg-surface text-foreground"
        : undefined,
    items.length === 0 && (art != null ? "pb-20" : "pb-12"),
    className,
  );
  const body = (
    <>
      <TitleTag
        data-slot="hero-panel-title"
        className={
          art != null
            ? "text-page-title text-balance"
            : "text-2xl font-semibold text-balance @xl/hero:text-3xl"
        }
      >
        {title}
      </TitleTag>
      {children != null && (
        <div
          data-slot="hero-panel-prompt"
          className={cn(
            "flex w-full justify-center text-start text-foreground",
            art != null ? "max-w-160" : "max-w-xl",
          )}
        >
          {children}
        </div>
      )}
      {items.length > 0 && (
        <div
          data-slot="hero-panel-artifacts"
          aria-hidden="true"
          className={cn(
            "pointer-events-none relative mt-3 -mb-10 flex h-40 items-start justify-center",
            FADE,
          )}
        >
          {items.map((item, index) => (
            <div
              key={index}
              data-slot="hero-panel-artifact-place"
              className={cn("relative -mx-1.5", PLACES[index + offset])}
            >
              {item}
            </div>
          ))}
        </div>
      )}
      {art != null && items.length === 0 && (
        <div
          data-slot="hero-panel-art"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-16 overflow-hidden",
            FADE,
          )}
        >
          {art}
        </div>
      )}
    </>
  );
  if (hero)
    return (
      <HeroSurface
        data-slot="hero-panel"
        data-variant={variant}
        data-searching={searching ? "" : undefined}
        variant={variant}
        tone={tone}
        moving={!searching}
        render={<section />}
        className={rootClass}
        {...(props as React.ComponentPropsWithRef<"div">)}
      >
        {body}
      </HeroSurface>
    );
  return (
    <section
      data-slot="hero-panel"
      data-variant={variant}
      data-searching={searching ? "" : undefined}
      className={rootClass}
      {...props}
    >
      {body}
    </section>
  );
}

/** Props accepted by `HeroArtifact`. */
export type HeroArtifactProps = React.ComponentPropsWithRef<"div">;

/**
 * `HeroArtifact` — the card one artifact is drawn on: 192px wide, `raised`, a card corner and one
 * shadow, so every artifact in a hero shares one scale and one depth. Put a real part inside.
 *
 * @example
 * <HeroArtifact><MiniChart type="bars" data={series} /></HeroArtifact>
 */
export function HeroArtifact({ className, ...props }: HeroArtifactProps) {
  return (
    <div
      data-slot="hero-artifact"
      className={cn(
        "w-48 shrink-0 overflow-hidden rounded-card bg-raised p-3 text-start text-foreground shadow-[0_1px_2px_oklch(0_0_0/0.06),0_14px_30px_-16px_oklch(0_0_0/0.35)] dark:shadow-[0_16px_32px_-14px_oklch(0_0_0/0.85)]",
        className,
      )}
      {...props}
    />
  );
}
