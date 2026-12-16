// @vegastack brand-logo@0.176.0 sha256-BDLaDBPGp0c3qDuAhHld/rdVSBp8Ijs1iKrY6OWdGkM=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

/** Props accepted by `BrandFavicon`. */
export interface BrandFaviconProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The site icon's URL (the host app's favicon route). */
  src: string;
  /**
   * What stands in its place when the icon is missing or fails to load: a whole tile of its own
   * (a letter or a neutral icon), rendered instead of this one.
   */
  fallback: React.ReactNode;
  /** Classes on the image: its size inside the tile. @default undefined */
  imageClassName?: string;
}

/**
 * `BrandFavicon` — a provider's own site icon on a small tile, light in dark mode so a dark icon
 * stays readable; `fallback` in its place when the icon is missing or fails to load. The client
 * leaf of `BrandLogo` and `ConnectionIcon`: only the load check needs the browser.
 *
 * @example
 * <BrandFavicon src="/api/favicon?site=claude.ai" fallback={<LetterTile />} className="size-5" />
 */
export function BrandFavicon({
  src,
  fallback,
  imageClassName,
  className,
  ...props
}: BrandFaviconProps): React.ReactElement {
  const [failed, setFailed] = React.useState<string | null>(null);
  if (failed === src) return <>{fallback}</>;
  return (
    <span
      data-mark="site-icon"
      {...props}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-tile dark:bg-foreground",
        className,
      )}
    >
      <img
        src={src}
        alt=""
        decoding="async"
        loading="lazy"
        referrerPolicy="no-referrer"
        className={cn("object-contain", imageClassName)}
        // An image that failed before hydration never fires `error` for React: check on mount.
        ref={(node) => {
          if (node?.complete && node.naturalWidth === 0) setFailed(src);
        }}
        onError={() => setFailed(src)}
      />
    </span>
  );
}
