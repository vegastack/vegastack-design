// @vegastack brand-logo@0.205.10 sha256-3NmYXGLUnthH6F0y0c5VpQOAZv7YgJTY5nQwaXE+wJU=

import * as React from "react";
import { cn } from "@vegastack/design";

/** Props every bundled brand mark takes. */
export interface BrandMarkProps {
  /**
   * `light` always draws the mark for a light surface (a white logo plate); `auto` swaps to the
   * kit's dark-surface file with the theme, where there is one.
   * @default "auto"
   */
  surface?: "auto" | "light";
  /** What shows instead if the mark's file can't load. @default undefined */
  fallback?: React.ReactNode;
  /** The mark's size inside its tile. @default undefined */
  className?: string;
}

/**
 * `BrandMarkImage` — a bundled mark as an image, so its gradients and masks keep their own ids
 * however many copies a page holds. Decorative: the tile around it carries the name.
 *
 * @example
 * <BrandMarkImage light={LIGHT} dark={DARK} className="size-full" />
 */
export function BrandMarkImage({
  light,
  dark,
  surface = "auto",
  className,
}: Omit<BrandMarkProps, "fallback"> & {
  /** The mark as a `data:` URL. */
  light: string;
  /** The kit's dark-surface file, where the light one would vanish. @default undefined */
  dark?: string;
}) {
  const swap = surface === "auto" && dark;
  const shape = cn("object-contain", className);
  return (
    <>
      <img
        src={light}
        alt=""
        draggable={false}
        className={cn(shape, swap && "dark:hidden")}
      />
      {swap ? (
        <img
          src={dark}
          alt=""
          draggable={false}
          className={cn(shape, "hidden dark:block")}
        />
      ) : null}
    </>
  );
}
