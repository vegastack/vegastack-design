// @vegastack hero-surface@0.183.0 sha256-l+bvo8AruO3l7lWmaeoYWChzQNLHf6hzjiMrydL4On0=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * HeroSurface — the one highlighted ground of a screen (DS-2.27; decisions 26, 63): the check-in
 * card on Home, a first-run or creation hero, the download page. Three grounds, all on the
 * `surface-*` utilities and the `hero-*` tokens (DS-2.5):
 *
 *   aurora      three soft colour fields drifting slowly over a tinted base with a faint grain (the
 *               default); the fields never leave the card
 *   conic       a slow ring of light around a calm centre
 *   grain-soft  a still, warm two-tone wash under the same faint grain
 *
 * `tone` recolours the aurora's fields: `accent` (`hero-a/b/c`), `lilac` or `warm`. The ground has
 * no edge (63) and carries `hero-ink`. Movement stops while the surface is off screen (an
 * IntersectionObserver sets `data-offscreen`), under reduced motion and in print, and with
 * `moving={false}`. One per screen: two moving grounds compete for the eye.
 * ----------------------------------------------------------------------------------------------*/

/** The hero grounds. */
export type HeroSurfaceVariant = "aurora" | "conic" | "grain-soft";
/** The aurora's colour fields: the accent's (`hero-a/b/c`), lilac or warm. */
export type HeroSurfaceTone = "accent" | "lilac" | "warm";

/** Props accepted by `HeroSurface`. */
export interface HeroSurfaceProps extends useRender.ComponentProps<"div"> {
  /** The ground. @default "aurora" */
  variant?: HeroSurfaceVariant;
  /** The aurora's colour fields; `conic` and `grain-soft` keep their own colours. @default "accent" */
  tone?: HeroSurfaceTone;
  /** The ground drifts (aurora) or turns (conic); `false` holds a still frame. @default true */
  moving?: boolean;
}

const VARIANT: Record<HeroSurfaceVariant, string> = {
  aurora: "surface-aurora",
  conic: "surface-conic",
  // The design's warm grain wears the aurora's faint grain (18% in overlay) over its wash.
  "grain-soft":
    "surface-grain-soft surface-grain [--grain-opacity:var(--pattern-aurora-grain)] [--grain-blend:overlay] dark:[--grain-blend:overlay]",
};

/** Each tone re-points the aurora's three fields. */
const TONE: Record<HeroSurfaceTone, string | undefined> = {
  accent: undefined,
  lilac:
    "[--color-hero-a:var(--hero-lilac-a)] [--color-hero-b:var(--hero-lilac-b)] [--color-hero-c:var(--hero-lilac-c)]",
  warm: "[--color-hero-a:var(--hero-warm-a)] [--color-hero-b:var(--hero-warm-b)] [--color-hero-c:var(--hero-warm-c)]",
};

/**
 * `HeroSurface` — a screen's one highlighted ground: aurora, conic or a soft warm grain, moving
 * slowly and pausing off screen. Lay the content on it; set the corner and padding yourself.
 *
 * @example
 * <HeroSurface className="rounded-card p-5">
 *   <p className="font-serif text-xl">What's the one thing that would make today a win?</p>
 *   <Button shape="pill">Start check-in</Button>
 * </HeroSurface>
 * <HeroSurface variant="conic" render={<section />} className="rounded-card p-8">…</HeroSurface>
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
  const animated = moving && variant !== "grain-soft";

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

  return useRender({
    defaultTagName: "div",
    ref,
    // The element's own children move beside the ground; left on it, they would replace the ground.
    render: React.isValidElement<React.PropsWithChildren>(render)
      ? React.cloneElement(render, { children: undefined })
      : render,
    props: mergeProps<"div">(
      {
        ...({ "data-slot": "hero-surface" } as React.ComponentProps<"div">),
        className: cn(
          "relative isolate overflow-hidden text-hero-ink",
          className,
        ),
      },
      {
        ...props,
        // The ground is its own layer behind the content: the host's own background, `::before` and
        // `::after` stay the host's.
        children: (
          <>
            <span
              ref={ground}
              aria-hidden="true"
              data-slot="hero-surface-ground"
              className={cn(
                "pointer-events-none absolute inset-0 -z-1 m-0 rounded-[inherit] border-0",
                VARIANT[variant],
                variant === "aurora" && TONE[tone],
                !moving && "before:animate-none after:animate-none",
              )}
            />
            {children ??
              (React.isValidElement<React.PropsWithChildren>(render)
                ? render.props.children
                : undefined)}
          </>
        ),
      },
    ),
    state: {
      variant,
      tone,
      moving: animated,
    },
  });
}
