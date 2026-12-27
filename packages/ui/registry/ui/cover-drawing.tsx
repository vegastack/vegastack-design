// @vegastack cover@0.205.10 sha256-ztKSXQmDbapOvfL+suanizohtbbjWpDeO6k6o4ICumM=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  coverDrawing,
  coverArtSvg,
  type CoverDrawingName,
} from "@/components/ui/cover-art";

/* ---
`CoverDrawing` shows one drawing of the catalogue in whatever box it is given, cropped to its middle.
The drawing is written once in the browser and kept as a picture, so ten covers of one kind cost one
drawing and nothing of it stands in the page. It is a `data:` picture, which a page's security rules
for images usually allow already; measured, 200 covers are as light as with `blob:` addresses. Until it
is there, its own mean colour is.
--- */

/** An SVG as an address: only the signs an address can't hold are written as codes. */
const asAddress = (svg: string) =>
  `data:image/svg+xml,${svg.replace(/[%#<>"]/g, encodeURIComponent)}`;

const pictures = new Map<string, string>();
const loading = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/**
 * Draws a cover once. A load that failed (no signal) is not kept here, so the next cover asks again;
 * some browsers and bundlers remember the failure themselves, and then it comes back with a reload.
 */
function loadPicture(name: CoverDrawingName) {
  let load = loading.get(name);
  if (!load) {
    load = coverArtSvg(name).then(
      (svg) => {
        pictures.set(name, asAddress(svg));
        for (const listener of listeners) listener();
      },
      (error: unknown) => {
        loading.delete(name);
        throw error;
      },
    );
    loading.set(name, load);
  }
  return load;
}

/**
 * The address of a drawing as a picture, once it is drawn; it loads the drawing the first time one is
 * asked for. For a part that lays out its own image.
 *
 * @example
 * const src = useCoverPicture("blueprint");
 */
export function useCoverPicture(
  name: CoverDrawingName | null | undefined,
  onError?: () => void,
): string | undefined {
  const picture = React.useSyncExternalStore(
    subscribe,
    () => (name ? pictures.get(name) : undefined),
    () => undefined,
  );
  const failed = React.useEffectEvent(() => onError?.());
  React.useEffect(() => {
    if (!name || pictures.has(name)) return;
    let here = true;
    loadPicture(name).catch(() => {
      if (here) failed();
    });
    return () => {
      here = false;
    };
  }, [name]);
  return picture;
}

/** Props accepted by `CoverDrawing`. */
export interface CoverDrawingProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** Which drawing of the catalogue. */
  name: CoverDrawingName;
  /** What it shows, when that says more than the words beside it. @default "" */
  alt?: string;
  /** Which height of the drawing stays in a low box, in percent from its top. @default 50 */
  cut?: number;
}

/**
 * `CoverDrawing` — one of the 54 covers, filling its box and cropped to its middle. `Cover` and
 * `PageCover` draw with it; use it alone only where neither shape fits.
 *
 * @example
 * <CoverDrawing name="blueprint" className="h-12 w-20 rounded-tile" />
 */
export function CoverDrawing({
  name,
  alt = "",
  cut = 50,
  className,
  style,
  ...props
}: CoverDrawingProps) {
  const src = useCoverPicture(name);
  const [ready, setReady] = React.useState<string>();
  return (
    <span
      data-slot="cover-drawing"
      data-name={name}
      className={cn("block overflow-hidden", className)}
      style={
        {
          backgroundColor: coverDrawing(name)?.ground,
          "--cover-cut": `${cut}%`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {src ? (
        <img
          key={src}
          src={src}
          alt={alt}
          decoding="async"
          data-ready={ready === src ? "" : undefined}
          onLoad={() => setReady(src)}
          className="size-full object-cover object-[50%_var(--cover-cut)] opacity-0 transition-opacity duration-quick ease-standard data-ready:opacity-100"
        />
      ) : null}
    </span>
  );
}
