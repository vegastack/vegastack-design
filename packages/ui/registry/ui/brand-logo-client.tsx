// @vegastack brand-logo@0.196.0 sha256-/f+YggNmJ6ABXWAPF4KQaif6E03SGtlZsqzTpl97BnE=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

/**
 * The soft logo tile (P9): a grey one step off the page, lit from above, with a hairline edge and a
 * small shadow, so a logo stands out on any row. Opaque: a selected row's colour never tints it.
 */
export const LOGO_PLATE = cn(
  "bg-linear-to-b from-[color-mix(in_oklch,var(--foreground)_3%,var(--background))] to-[color-mix(in_oklch,var(--foreground)_6%,var(--background))]",
  "shadow-[inset_0_0_0_0.5px_color-mix(in_oklch,var(--foreground)_13%,transparent),inset_0_1px_0_var(--background),0_1px_2px_rgb(0_0_0/0.07)]",
  "dark:from-[color-mix(in_oklch,var(--foreground)_17%,var(--background))] dark:to-[color-mix(in_oklch,var(--foreground)_13%,var(--background))]",
  "dark:shadow-[inset_0_0_0_0.5px_color-mix(in_oklch,var(--foreground)_12%,transparent),inset_0_1px_0_color-mix(in_oklch,var(--foreground)_8%,transparent),0_1px_2px_rgb(0_0_0/0.4)]",
);

/** Under an icon whose ink nobody knows: in dark a black one would vanish, so its tile is light. */
export const LOGO_PLATE_UNKNOWN = cn(
  LOGO_PLATE,
  "dark:from-[color-mix(in_oklch,var(--foreground)_96%,var(--background))] dark:to-[color-mix(in_oklch,var(--foreground)_90%,var(--background))]",
);

/** Props accepted by `BrandFavicon`. */
export interface BrandFaviconProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The site icon's URL (the host app's favicon route). */
  src: string;
  /** Its file for a dark surface, where `src` would vanish. @default undefined */
  darkSrc?: string;
  /**
   * What stands in its place when the icon is missing or fails to load: a whole tile of its own
   * (a letter or a neutral icon), rendered instead of this one.
   */
  fallback: React.ReactNode;
  /**
   * A service this system knows by name (`isServiceSite`): its icon reads on the soft tile in dark
   * too. Any other site's keeps a light, dimmed ground there, since its icon may be black.
   * @default false
   */
  known?: boolean;
  /** The soft tile under it; off beside text, where every logo stands alone. @default true */
  plate?: boolean;
  /** Classes on the image: its size inside the tile. @default undefined */
  imageClassName?: string;
}

/**
 * `BrandFavicon` — a site's own icon on the soft logo tile. The tile has no ground until the icon is
 * there, so nothing blank shows while it loads; `fallback` takes its place when the icon is missing
 * or fails. The client leaf of `BrandLogo`: only the load check needs the browser.
 *
 * @example
 * <BrandFavicon known src="/api/favicon?site=claude.ai" fallback={<LetterTile />} className="size-5" />
 */
export function BrandFavicon({
  src,
  darkSrc,
  fallback,
  known = false,
  plate = true,
  imageClassName,
  className,
  ...props
}: BrandFaviconProps): React.ReactElement {
  const [state, setState] = React.useState<{
    src: string;
    status: "loaded" | "failed";
  } | null>(null);
  const status = state?.src === src ? state.status : null;
  if (status === "failed") return <>{fallback}</>;
  return (
    <span
      data-mark="site-icon"
      {...props}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        plate && "overflow-hidden rounded-tile",
        plate &&
          status === "loaded" &&
          (known ? LOGO_PLATE : LOGO_PLATE_UNKNOWN),
        className,
      )}
    >
      <img
        src={src}
        alt=""
        decoding="async"
        // The hidden one of a pair still has to load: it says whether the logo is there.
        loading={darkSrc ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
        className={cn(
          "object-contain",
          imageClassName,
          darkSrc && "dark:hidden",
        )}
        // An image that loaded or failed before hydration fires no event for React.
        ref={(node) => {
          if (node?.complete && !status)
            setState({
              src,
              status: node.naturalWidth > 0 ? "loaded" : "failed",
            });
        }}
        onLoad={() => setState({ src, status: "loaded" })}
        onError={() => setState({ src, status: "failed" })}
      />
      {darkSrc ? (
        <img
          src={darkSrc}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className={cn("hidden object-contain dark:block", imageClassName)}
        />
      ) : null}
    </span>
  );
}
