// @vegastack cover@0.205.10 sha256-FS9Y9OY85O7xzbHrcE8A9M0Mf9yx13FDRGOz4hUYpuM=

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
drawing and nothing of it stands in the page. Until it is there, its own mean colour is.
--- */

const pictures = new Map<string, string>();
const loading = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Draws a cover once. A load that failed (no signal) is not kept, so the next cover asks again. */
function loadPicture(name: CoverDrawingName) {
  let load = loading.get(name);
  if (!load) {
    load = coverArtSvg(name).then(
      (svg) => {
        pictures.set(
          name,
          URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })),
        );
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
      style={{ backgroundColor: coverDrawing(name)?.ground, ...style }}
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
          className="size-full object-cover opacity-0 transition-opacity duration-quick ease-standard data-ready:opacity-100"
        />
      ) : null}
    </span>
  );
}
