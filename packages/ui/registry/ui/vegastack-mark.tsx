// @vegastack vegastack-mark@0.205.10 sha256-9kBMa/9eKO9XinWPBkZAAL7Niqme1pnyVIdSFIrXGxc=

import * as React from "react";
import { cn } from "@vegastack/design";
import { BrandIcon, type BrandIconModule } from "@vegastack/design/icons";

/* ---
`VegaStackMark` is the canonical VegaStack V — the one mark web, desktop and phone draw (API-50). Its
geometry is the high-precision master the design system adopted on 14-11-2026 (the mobile repository's
`tool/branding/source/vegastack-v.svg`, the same path as the web app's `icon.svg` and the docs site's
`brand/vegastack-mark.svg`), in the web app's optical box (8% clear space on every side). The
`wordmark` variant is the V with "VegaStack" set beside it, from the marketing site's wordmark source,
unchanged.

It is drawn in `currentColor`, so it takes the ink around it in either theme; never the brand's own
fill. Decorative by default (the product name is usually in text beside it); give it a `label` when
it stands alone. `animated` lets it arrive once — a quiet settle on MOT-16's pop-in — for a splash or
a sign-in screen; it never loops.
--- */

/** The V's outline (2400-unit master, unchanged). */
export const VEGASTACK_MARK_PATH =
  "M1549.83,129.15l-240,418.98c0,0,152.54,0,211.53,0s52.88,40.68,20.34,85.42s-512.54,685.42-547.12,724.07c-34.58,38.64-79.32,46.78-48.81-44.75s178.98-506.44,178.98-506.44s-215.59,0-254.24,0c-38.64,0-30.51-21.38-16.27-49.34c14.24-27.95,307.12-627.95,307.12-627.95s-791.19,0-921.36,0S0,212.54,0,348.81S65.08,572.54,105.76,653.9s697.63,1212.2,776.95,1358.64s162.71,258.31,311.19,258.31s209.49-63.05,329.49-272.54s722.03-1246.78,791.19-1374.92c69.15-128.14,85.42-168.81,85.42-258.31s-71.19-235.93-288.81-235.93C1893.56,129.15,1549.83,129.15,1549.83,129.15z";

/** The V's view box: the master's 2400 units with 8% clear space on every side (the web app's box). */
export const VEGASTACK_MARK_VIEWBOX = "-192 -192.01 2784 2784";

/** The wordmark's paths: the V, then "VegaStack" (2500 × 435.96, unchanged). */
const WORDMARK_PATHS = [
  "M236,0l-36.46,63.88c0,0,23.29,0,32.12,0s8,6.25,3,12.96c-4.96,6.92-78.08,104.42-83.29,110.25 c-5.17,5.83-12.08,7.12-7.33-6.92c4.75-14.04,27.17-77,27.17-77s-32.79,0-38.62,0c-5.83,0-4.75-3.25-2.38-7.54 C132.46,91.25,177.12,0,177.12,0S56.75,0,36.88,0S0,12.71,0,33.46c0,20.71,9.92,34.08,16.17,46.38S122.29,264.5,134.38,286.71 c12.08,22.21,24.79,39.25,47.46,39.25s31.92-9.5,50.25-41.42S342.12,94.71,352.46,75.29c10.58-19.42,12.96-25.67,12.96-39.25 S354.67,0,321.46,0S236,0,236,0z",
  "M634.38,217.33H456.54c1.46,17.21,7.63,30.71,18.46,40.46s24.17,14.62,39.96,14.62 c22.83,0,39.08-9.58,48.75-28.83H630c-7.04,22.96-20.5,41.83-40.42,56.58c-19.92,14.79-44.33,22.17-73.33,22.17 c-23.42,0-44.42-5.08-63-15.29c-18.58-10.17-33.08-24.63-43.46-43.25c-10.38-18.62-15.58-40.17-15.58-64.54 c0-24.67,5.12-46.33,15.38-65c10.25-18.62,24.58-33,43.04-43.04c18.46-10.04,39.67-15.08,63.67-15.08 c23.12,0,43.83,4.88,62.12,14.62c18.29,9.75,32.5,23.58,42.58,41.54c10.08,17.92,15.17,38.5,15.17,61.75 C636.12,202.67,635.54,210.42,634.38,217.33z M572.46,176.88c-0.29-15.5-6-27.87-17.12-37.21s-24.75-14-40.83-14 c-15.25,0-28.04,4.54-38.42,13.54c-10.38,9.04-16.75,21.58-19.08,37.67H572.46z",
  "M824.04,86.71c13.75,7.04,24.58,16.13,32.5,27.33v-34h61.92v240.12c0,22.08-4.54,41.83-13.62,59.17 c-9.08,17.33-22.71,31.12-40.83,41.33c-18.17,10.17-40.12,15.29-65.88,15.29c-34.54,0-62.88-7.92-84.96-23.67 c-22.12-15.79-34.62-37.29-37.54-64.54h61.04c3.21,10.92,10.17,19.58,20.87,26.04c10.67,6.46,23.62,9.67,38.88,9.67 c17.83,0,32.33-5.25,43.46-15.71c11.12-10.46,16.67-26.33,16.67-47.54v-37c-7.92,11.21-18.83,20.54-32.71,27.96 c-13.92,7.46-29.79,11.21-47.62,11.21c-20.5,0-39.21-5.17-56.21-15.5s-30.37-24.88-40.17-43.67 c-9.79-18.79-14.71-40.38-14.71-64.75c0-24.13,4.92-45.46,14.71-64.12c9.79-18.62,23.12-33,39.96-43.04s35.62-15.08,56.42-15.08 C794.33,76.17,810.29,79.67,824.04,86.71z M847.75,161.58c-5.88-10.46-13.75-18.5-23.71-24.08s-20.62-8.38-32.04-8.38 s-21.96,2.71-31.62,8.17c-9.67,5.46-17.5,13.42-23.5,23.88c-6,10.46-9,22.87-9,37.21c0,14.33,3,26.88,9,37.67 c6,10.75,13.88,19,23.71,24.75c9.79,5.75,20.25,8.63,31.42,8.63c11.42,0,22.08-2.79,32.04-8.38c9.96-5.58,17.83-13.62,23.71-24.08 c5.88-10.46,8.79-23.04,8.79-37.67C856.54,184.67,853.62,172.04,847.75,161.58z",
  "M977.5,134.25c9.79-18.62,23.13-33,39.96-43.04c16.83-10.04,35.62-15.08,56.42-15.08 c18.17,0,34.04,3.58,47.62,10.75c13.62,7.17,24.5,16.21,32.71,27.12V80h61.92v238.42h-61.92v-34.83 c-7.92,11.21-18.83,20.46-32.71,27.75c-13.92,7.29-29.92,11-48.08,11c-20.5,0-39.17-5.17-56-15.5 c-16.83-10.33-30.17-24.88-39.96-43.67c-9.79-18.79-14.71-40.37-14.71-64.75C962.79,174.29,967.71,152.92,977.5,134.25z M1145.46,161.58c-5.88-10.46-13.75-18.5-23.71-24.08s-20.62-8.38-32.04-8.38s-21.96,2.71-31.62,8.17 c-9.67,5.46-17.5,13.42-23.5,23.88s-9,22.87-9,37.21c0,14.33,3,26.88,9,37.67c6,10.75,13.88,19,23.71,24.75 c9.79,5.75,20.25,8.63,31.42,8.63c11.42,0,22.08-2.79,32.04-8.38c9.96-5.58,17.83-13.62,23.71-24.08s8.79-23.04,8.79-37.67 C1154.25,184.67,1151.29,172.04,1145.46,161.58z",
  "M1324.38,310.71c-17.12-7.17-30.67-17.5-40.62-31c-9.96-13.5-15.08-29.42-15.38-47.75h65.88 c0.88,12.33,5.33,22.08,13.42,29.25c8.04,7.17,19.08,10.75,33.13,10.75c14.33,0,25.62-3.37,33.83-10.12 c8.21-6.75,12.29-15.54,12.29-26.46c0-8.92-2.79-16.21-8.33-21.96c-5.54-5.75-12.5-10.25-20.88-13.54 c-8.33-3.29-19.83-6.96-34.46-10.96c-19.92-5.75-36.08-11.42-48.54-17c-12.46-5.58-23.12-14.04-32.04-25.38 s-13.37-26.46-13.37-45.42c0-17.79,4.54-33.29,13.62-46.46c9.08-13.17,21.79-23.29,38.21-30.33 c16.38-7.04,35.12-10.54,56.21-10.54c31.58,0,57.29,7.54,77.04,22.58c19.75,15.04,30.67,36.08,32.71,63.04h-67.63 c-0.58-10.33-5.04-18.88-13.38-25.62c-8.33-6.75-19.42-10.13-33.17-10.13c-12,0-21.58,3-28.75,9.04 c-7.17,6.04-10.75,14.79-10.75,26.25c0,8.04,2.71,14.71,8.12,20c5.42,5.33,12.13,9.62,20.21,12.92 c8.04,3.29,19.38,7.08,34.04,11.42c19.92,5.75,36.17,11.5,48.75,17.21c12.58,5.75,23.42,14.33,32.5,25.79 c9.04,11.5,13.62,26.54,13.62,45.21c0,16.08-4.25,31-12.75,44.75c-8.5,13.75-20.92,24.75-37.29,32.92 c-16.42,8.17-35.88,12.25-58.42,12.25C1360.75,321.46,1341.5,317.88,1324.38,310.71z",
  "M1615.25,129.54v115.33c0,8.04,2,13.88,5.96,17.42c3.96,3.58,10.58,5.38,19.96,5.38h28.54v50.79h-38.62 c-51.79,0-77.71-24.67-77.71-74.04V129.54h-29v-49.5h29V21.08h61.92v58.96h54.46v49.5H1615.25z",
  "M1712.96,134.25c9.79-18.62,23.12-33,39.96-43.04s35.67-15.08,56.46-15.08c18.12,0,34.04,3.58,47.62,10.75 c13.62,7.17,24.5,16.21,32.71,27.12V80h61.92v238.42h-61.92v-34.83c-7.92,11.21-18.83,20.46-32.71,27.75 c-13.88,7.29-29.92,11-48.08,11c-20.5,0-39.17-5.17-56-15.5c-16.83-10.33-30.17-24.88-39.96-43.67 c-9.83-18.79-14.71-40.37-14.71-64.75C1698.25,174.29,1703.12,152.92,1712.96,134.25z M1880.92,161.58 c-5.88-10.46-13.79-18.5-23.71-24.08c-9.96-5.58-20.62-8.38-32.04-8.38s-21.96,2.71-31.62,8.17c-9.67,5.46-17.5,13.42-23.5,23.88 s-9,22.87-9,37.21c0,14.33,3,26.88,9,37.67c6,10.75,13.92,19,23.71,24.75c9.79,5.75,20.25,8.63,31.38,8.63 c11.42,0,22.08-2.79,32.04-8.38c9.96-5.58,17.88-13.62,23.71-24.08c5.83-10.46,8.79-23.04,8.79-37.67 C1889.67,184.67,1886.75,172.04,1880.92,161.58z",
  "M2011.29,134.5c10.25-18.5,24.46-32.83,42.58-43.04c18.12-10.17,38.92-15.25,62.33-15.25 c30.17,0,55.12,7.38,74.88,22.17s33,35.5,39.75,62.21h-66.29c-3.5-10.33-9.46-18.46-17.79-24.33c-8.33-5.88-18.67-8.83-30.96-8.83 c-17.54,0-31.46,6.25-41.71,18.71c-10.25,12.5-15.38,30.21-15.38,53.17c0,22.67,5.12,40.25,15.38,52.71 c10.25,12.46,24.12,18.71,41.71,18.71c24.88,0,41.12-10.92,48.75-32.71h66.29c-6.75,25.79-20.04,46.33-39.96,61.54 c-19.92,15.21-44.79,22.83-74.62,22.83c-23.42,0-44.21-5.08-62.33-15.29c-18.17-10.17-32.38-24.54-42.58-43.04 c-10.25-18.54-15.38-40.08-15.38-64.79S2001.04,153,2011.29,134.5z",
  "M2420.08,318.46l-82.54-101.54v101.54h-61.46V0h61.46v181.17l81.67-101.13h79.92L2392,199.67l108,118.79 H2420.08z",
] as const;

const WORDMARK_VIEWBOX = "0 0 2500 435.96";

function module(
  slug: string,
  title: string,
  viewBox: string,
  paths: readonly string[],
): BrandIconModule {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="currentColor" aria-hidden="true" focusable="false">${paths
    .map((d) => `<path d="${d}"/>`)
    .join("")}</svg>`;
  return { slug, title, hex: "", svg, variants: { mono: svg } };
}

const MARK = module("vegastack", "VegaStack", VEGASTACK_MARK_VIEWBOX, [
  VEGASTACK_MARK_PATH,
]);
const WORDMARK = module(
  "vegastack-wordmark",
  "VegaStack",
  WORDMARK_VIEWBOX,
  WORDMARK_PATHS,
);

/** The mark's height per size (the wordmark keeps its 5.73 : 1 proportion). */
const SIZE = {
  sm: { mark: "size-4", wordmark: "h-3 w-auto aspect-[2500/436]" },
  default: { mark: "size-5", wordmark: "h-4 w-auto aspect-[2500/436]" },
  lg: { mark: "size-8", wordmark: "h-6 w-auto aspect-[2500/436]" },
  xl: { mark: "size-12", wordmark: "h-9 w-auto aspect-[2500/436]" },
} as const;

/** Props accepted by `VegaStackMark`. */
export interface VegaStackMarkProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /**
   * `mark` is the V alone; `wordmark` is the V with "VegaStack".
   * @default "mark"
   */
  variant?: "mark" | "wordmark";
  /**
   * `sm` 16px · `default` 20px · `lg` 32px · `xl` 48px (the mark's box; the wordmark's height is
   * 12 · 16 · 24 · 36px).
   * @default "default"
   */
  size?: "sm" | "default" | "lg" | "xl";
  /**
   * The accessible name when it stands alone ("VegaStack"). Omit it beside the product's name: it is
   * then decorative.
   * @default undefined
   */
  label?: string;
  /**
   * Arrive once with a quiet settle (a splash, sign-in). Never loops; reduced motion shows it at rest.
   * @default false
   */
  animated?: boolean;
}

/**
 * `VegaStackMark` — the canonical VegaStack V (or wordmark), in `currentColor`. Server-safe.
 *
 * @example
 * <VegaStackMark />                                    // decorative, beside "VegaStack"
 * <VegaStackMark size="xl" label="VegaStack" animated /> // a sign-in screen
 * <VegaStackMark variant="wordmark" size="lg" label="VegaStack" />
 */
export function VegaStackMark({
  variant = "mark",
  size = "default",
  label,
  animated = false,
  className,
  ...props
}: VegaStackMarkProps): React.ReactElement {
  return (
    <span
      data-slot="vegastack-mark"
      data-variant={variant}
      data-size={size}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-flex shrink-0 items-center text-current",
        SIZE[size][variant],
        animated && "motion-pop-in",
        className,
      )}
      {...props}
    >
      <BrandIcon
        icon={variant === "wordmark" ? WORDMARK : MARK}
        variant="mono"
        aria-label=""
        className="size-full"
      />
    </span>
  );
}
