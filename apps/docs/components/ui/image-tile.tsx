// @vegastack image-tile@0.205.10 sha256-DXBtXrZRvl1VJi/sgMja0qbewvajv9ppU22SiSzjfH4=

"use client";

import * as React from "react";
import { ImageOff, X } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { tileOverlayButtonClasses } from "@/lib/tile-overlay";

/* ------------------------------------------------------------------------------------------------
 * ImageTile — an image someone is about to send, as a square with its ✕ always in the corner: no
 * name, no frame round the picture. `ImageTileGroup` lays the tiles in a wrapping row and keeps the
 * keyboard's place when one goes.
 * ----------------------------------------------------------------------------------------------*/

const RemovingContext = React.createContext<{
  /** A tile's ✕ was pressed. */
  press: (tile: HTMLElement | null) => void;
  /** A tile left the page. */
  left: () => void;
}>({ press: () => {}, left: () => {} });

const buttonsOf = (group: HTMLElement | null) =>
  group
    ? [
        ...group.querySelectorAll<HTMLElement>(
          '[data-slot="image-tile-remove"]',
        ),
      ]
    : [];

/** Props for `ImageTileGroup`. */
export interface ImageTileGroupProps extends React.ComponentProps<"div"> {
  /**
   * Where focus goes when the last tile is removed: the control that adds one.
   * @default undefined
   */
  finalFocus?: () => HTMLElement | null | undefined;
}

/**
 * `ImageTileGroup` — the row of `ImageTile`s, a list to assistive technology. Removing a tile moves
 * focus to the next one's ✕, else the one before it, else to `finalFocus`; a tile the host removes
 * later (after a request) moves it then, and only if the person hasn't gone elsewhere.
 *
 * @example
 * <ImageTileGroup aria-label="Images" finalFocus={() => addRef.current}>
 *   {images.map((image, i) => (
 *     <ImageTile key={image.id} src={image.url} alt={`Image ${i + 1}`}
 *       removeLabel={`Remove image ${i + 1}`} onRemove={() => remove(image.id)} />
 *   ))}
 * </ImageTileGroup>
 */
export function ImageTileGroup({
  finalFocus,
  className,
  ...props
}: ImageTileGroupProps) {
  const group = React.useRef<HTMLDivElement>(null);
  const pressed = React.useRef<{
    tile: HTMLElement | null;
    at: number;
    of: number;
  } | null>(null);
  const final = React.useRef(finalFocus);
  React.useEffect(() => {
    final.current = finalFocus;
  });
  const [removing] = React.useState(() => ({
    press(tile: HTMLElement | null) {
      const buttons = buttonsOf(group.current);
      const at = buttons.findIndex((button) => tile?.contains(button));
      pressed.current = { tile, at, of: buttons.length };
    },
    // After the commit, so a tile the host remounts under another key is counted where it landed.
    left() {
      queueMicrotask(() => {
        const from = pressed.current;
        const buttons = buttonsOf(group.current);
        // Another tile left, and the pressed one stayed (the host refused, or is still at it).
        if (!from || from.tile?.isConnected || buttons.length >= from.of)
          return;
        pressed.current = null;
        // The pressed ✕ took focus with it to the body; anything else focused is the person's own
        // place, another tile's ✕ included.
        const active = document.activeElement;
        if (active && active !== document.body) return;
        (
          buttons[from.at] ??
          buttons[from.at - 1] ??
          final.current?.()
        )?.focus();
      });
    },
  }));
  return (
    <RemovingContext.Provider value={removing}>
      <div
        ref={group}
        role="list"
        data-slot="image-tile-group"
        className={cn("flex flex-wrap gap-2", className)}
        {...props}
      />
    </RemovingContext.Provider>
  );
}

/** Props for `ImageTile`. */
export interface ImageTileProps {
  /** The image's URL (an object URL before it is uploaded). */
  src: string;
  /** What the image is ("Screenshot of the page you were on"). */
  alt: string;
  /** Called when ✕ is pressed; take the tile out. */
  onRemove: () => void;
  /** The ✕'s name, saying which image it removes ("Remove image 2"). */
  removeLabel: string;
  /** The ✕ can't be pressed (the form is sending). @default false */
  disabled?: boolean;
  /**
   * Which part of the image shows, as CSS `object-position`. A screenshot is told by its top
   * (`"left top"`).
   * @default "center"
   */
  position?: string;
  /** Classes for the tile. @default undefined */
  className?: string;
}

/**
 * `ImageTile` — one image in an `ImageTileGroup`: 96px square, cropped to fill, with ✕ in its
 * corner. A broken image shows an icon and keeps its ✕.
 *
 * @example
 * <ImageTile src={shotUrl} alt="Screenshot of the page you were on" position="left top"
 *   removeLabel="Remove screenshot" onRemove={() => setShot(null)} />
 */
export function ImageTile({
  src,
  alt,
  onRemove,
  removeLabel,
  disabled = false,
  position = "center",
  className,
}: ImageTileProps) {
  const tile = React.useRef<HTMLDivElement>(null);
  const { press, left } = React.useContext(RemovingContext);
  React.useLayoutEffect(() => left, [left]);
  return (
    <div
      ref={tile}
      role="listitem"
      data-slot="image-tile"
      className={cn(
        "relative size-24 shrink-0 overflow-hidden rounded-block border",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        rounded="none"
        fallback={<ImageOff aria-hidden />}
        className="size-full"
        style={{ objectPosition: position }}
      />
      <Button
        data-slot="image-tile-remove"
        variant="ghost"
        size="icon-xs"
        aria-label={removeLabel}
        disabled={disabled}
        onClick={() => {
          press(tile.current);
          onRemove();
        }}
        className={cn("absolute end-1 top-1", tileOverlayButtonClasses)}
      >
        <X aria-hidden />
      </Button>
    </div>
  );
}
