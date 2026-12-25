// @vegastack hero-surface@0.205.10 sha256-dgMohxwTro8SP3tggnT1lZFqnjVZtT8iXYA523FUBfc=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * HeroSurface — a screen's one ground with colour (DS-2.27; decisions 26, 63; COL-28 as amended for
 * R2): the check-in card on Home, a first-run or creation hero, and a page's own header through
 * `PageHeader ground`. Six grounds on the `surface-*` utilities and the `hero-*` tokens (DS-2.5).
 *
 * Two move, for the moment a person arrives at:
 *   aurora      three soft colour fields drifting slowly over a tinted base with a faint grain (the
 *               default); the fields never leave the card
 *   conic       a slow ring of light around a calm centre
 *
 * Four are still, for a page a person works on every day:
 *   grain-soft  a warm two-tone wash in opposite corners under a faint grain
 *   mesh        two pools of the tone in the top corners under a faint grain
 *   daylight    one soft pool of light from the top edge, behind the drawing
 *   dots        a fine dot grid that fades out before the words
 *
 * `tone` recolours a ground: `accent` (`hero-a/b/c`), `lilac`, `warm`, or a tag hue, which gives a
 * module its own colour. The ground has no edge (63) and carries `hero-ink`. Movement stops while
 * the surface is off screen (an IntersectionObserver sets `data-offscreen`), under reduced motion
 * and in print, and with `moving={false}`. One ground per screen: two compete for the eye.
 * ----------------------------------------------------------------------------------------------*/

/** The grounds: `aurora` and `conic` move; the rest are still. */
export type HeroSurfaceVariant =
  "aurora" | "conic" | "grain-soft" | "mesh" | "daylight" | "dots";
/**
 * A ground's colour: the accent's fields (`hero-a/b/c`), lilac, warm, or a tag hue. Lime and gray are
 * left out: lime can't carry the secondary ink on the dark aurora, and gray is no colour.
 */
export type HeroSurfaceTone =
  | "accent"
  | "lilac"
  | "warm"
  | "blue"
  | "cyan"
  | "green"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "magenta"
  | "purple";

/** Props accepted by `HeroSurface`. */
export interface HeroSurfaceProps extends useRender.ComponentProps<"div"> {
  /** The ground. @default "aurora" */
  variant?: HeroSurfaceVariant;
  /** The ground's colour; `conic` and `grain-soft` keep their own. @default "accent" */
  tone?: HeroSurfaceTone;
  /** `aurora` drifts and `conic` turns; `false` holds their still frame. @default true */
  moving?: boolean;
}

/** The aurora's faint grain, 18% in overlay, for a still ground. */
const FAINT_GRAIN =
  "surface-grain [--grain-opacity:var(--pattern-aurora-grain)] [--grain-blend:overlay] dark:[--grain-blend:overlay]";

const VARIANT: Record<HeroSurfaceVariant, string> = {
  aurora: "surface-aurora",
  conic: "surface-conic",
  "grain-soft": `surface-grain-soft ${FAINT_GRAIN}`,
  mesh: `surface-mesh ${FAINT_GRAIN}`,
  daylight: "surface-daylight",
  dots: "surface-dots-soft",
};

/** Each tone re-points the ground's three fields. */
const TONE: Record<HeroSurfaceTone, string | undefined> = {
  accent: undefined,
  lilac:
    "[--color-hero-a:var(--hero-lilac-a)] [--color-hero-b:var(--hero-lilac-b)] [--color-hero-c:var(--hero-lilac-c)]",
  warm: "[--color-hero-a:var(--hero-warm-a)] [--color-hero-b:var(--hero-warm-b)] [--color-hero-c:var(--hero-warm-c)]",
  blue: "[--color-hero-a:var(--tag-blue)] [--color-hero-b:var(--tag-blue)] [--color-hero-c:var(--tag-blue)]",
  cyan: "[--color-hero-a:var(--tag-cyan)] [--color-hero-b:var(--tag-cyan)] [--color-hero-c:var(--tag-cyan)]",
  green:
    "[--color-hero-a:var(--tag-green)] [--color-hero-b:var(--tag-green)] [--color-hero-c:var(--tag-green)]",
  yellow:
    "[--color-hero-a:var(--tag-yellow)] [--color-hero-b:var(--tag-yellow)] [--color-hero-c:var(--tag-yellow)]",
  orange:
    "[--color-hero-a:var(--tag-orange)] [--color-hero-b:var(--tag-orange)] [--color-hero-c:var(--tag-orange)]",
  red: "[--color-hero-a:var(--tag-red)] [--color-hero-b:var(--tag-red)] [--color-hero-c:var(--tag-red)]",
  pink: "[--color-hero-a:var(--tag-pink)] [--color-hero-b:var(--tag-pink)] [--color-hero-c:var(--tag-pink)]",
  magenta:
    "[--color-hero-a:var(--tag-magenta)] [--color-hero-b:var(--tag-magenta)] [--color-hero-c:var(--tag-magenta)]",
  purple:
    "[--color-hero-a:var(--tag-purple)] [--color-hero-b:var(--tag-purple)] [--color-hero-c:var(--tag-purple)]",
};

/**
 * The grounds whose colours are their own, whatever the tone. `grain-soft` is always warm, and says so,
 * so a drawing on it takes the ground's colour and never the accent's blue.
 */
const OWN_TONE: Partial<Record<HeroSurfaceVariant, string>> = {
  conic: "",
  "grain-soft": TONE.warm,
};

/**
 * `HeroSurface` — a screen's one ground with colour: two that move slowly and pause off screen, and
 * four that are still. Lay the content on it; set the corner and padding yourself. For the top of a
 * page, use `PageHeader ground`.
 *
 * @example
 * <HeroSurface className="rounded-card p-5">
 *   <p className="font-serif text-xl">What's the one thing that would make today a win?</p>
 *   <Button shape="pill">Start check-in</Button>
 * </HeroSurface>
 * <HeroSurface variant="conic" render={<section />} className="rounded-card p-8">…</HeroSurface>
 * <HeroSurface variant="mesh" tone="green" className="rounded-card p-8">…</HeroSurface>
 */
export function HeroSurface({
  variant = "aurora",
  tone = "accent",
  moving = true,
  className,
  render,
  ref,
  children,
  ...props
}: HeroSurfaceProps) {
  const ground = React.useRef<HTMLSpanElement | null>(null);
  const animated = moving && (variant === "aurora" || variant === "conic");

  // Pause the drift while the ground is off screen: the attribute is set on the ground itself, so
  // scrolling never re-renders the content.
  React.useEffect(() => {
    const element = ground.current;
    if (!animated || element == null) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry)
        element.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.removeAttribute("data-offscreen");
    };
  }, [animated]);

  const element = React.isValidElement<React.PropsWithChildren>(render)
    ? render
    : undefined;
  const content = (
    <>
      {/* The ground is its own layer behind the content: the host's own background, `::before` and
          `::after` stay the host's. */}
      <span
        ref={ground}
        aria-hidden="true"
        data-slot="hero-surface-ground"
        className={cn(
          "pointer-events-none absolute inset-0 -z-1 m-0 rounded-[inherit] border-0",
          VARIANT[variant],
          !moving && "before:animate-none after:animate-none",
        )}
      />
      {children ?? element?.props.children}
    </>
  );

  return useRender({
    defaultTagName: "div",
    ref,
    // A render element's own `children` win the merge, even when undefined, so it carries the ground.
    render: element
      ? React.cloneElement(element, { children: content })
      : render,
    props: mergeProps<"div">(
      {
        ...({ "data-slot": "hero-surface" } as React.ComponentProps<"div">),
        className: cn(
          "relative isolate overflow-hidden text-hero-ink",
          // On the host, so what sits on the ground can read its colour too.
          OWN_TONE[variant] ?? TONE[tone],
          className,
        ),
      },
      {
        ...props,
        children: content,
      },
    ),
    state: {
      variant,
      tone,
      moving: animated,
    },
  });
}
