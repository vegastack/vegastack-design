// @vegastack page-cover@0.205.10 sha256-1Z68GogbPv7XKAF7DBboy/Q2cFDszPiJMvYn4Euws8c=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  coverDrawing,
  type CoverDrawingName,
  type CoverTone,
} from "@/components/ui/cover-art";
import { useCoverPicture } from "@/components/ui/cover-drawing";

/* ---
`PageCover` is the band above a page's title: a drawing of the catalogue or the person's own picture.
It moves in three moments and is still in between. A page that gets a cover opens it from the top while
the picture settles from slightly larger (`motion-cover-open`, 800 ms), a new cover fades over the old
one (`motion-cover-fade`, 400 ms), and one that is taken away closes again. A page that is opened with
its cover shows it at once. With reduced motion every one of them is simply there.
--- */

/** Props accepted by `PageCover`. */
export interface PageCoverProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * A drawing of the catalogue, by its stored name. A name that is none of ours counts as no cover.
   * @default undefined
   */
  drawing?: CoverDrawingName | (string & {}) | null;
  /** The person's own picture. Wins over `drawing`. @default undefined */
  src?: string | null;
  /** Candidate sources of the own picture, with `sizes`. @default undefined */
  srcSet?: string;
  /** Which candidate the band renders at. @default undefined */
  sizes?: string;
  /** What the own picture shows, when the page's title doesn't say it. @default "" */
  alt?: string;
  /**
   * The own picture's tone, from `coverToneOf`; a drawing knows its own. It is on the band as
   * `data-tone`.
   * @default "light"
   */
  tone?: CoverTone;
  /**
   * `card`: rounded, in line with the title. `bleed`: edge to edge, for a phone, where it runs up
   * behind the clock.
   * @default "card"
   */
  shape?: "card" | "bleed";
  /**
   * Play the opening on the first render too: for a page that gets its cover as it is made. A page
   * someone opens leaves it out.
   * @default false
   */
  arrive?: boolean;
  /**
   * What someone who may change the cover can do: `PageCoverAction`s. They show while the band is
   * pointed at or holds the focus, and always on a touch screen.
   * @default undefined
   */
  actions?: React.ReactNode;
  /** The name of the group of actions. @default "Cover" */
  actionsLabel?: string;
  /** Called when the opening or the closing has ended. @default undefined */
  onSettled?: (open: boolean) => void;
}

interface Picture {
  id: string;
  drawing?: CoverDrawingName;
  src?: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
}

/** One picture of the band. It calls `onReady` once it can be seen, or once it is clear it can't. */
function Layer({
  picture,
  onReady,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  picture: Picture;
  onReady: () => void;
}) {
  const drawn = useCoverPicture(picture.drawing, onReady);
  const src = picture.src ?? drawn;
  const [failed, setFailed] = React.useState(false);
  // A picture that came with the page's HTML loads before React listens.
  const ref = (img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) onReady();
  };
  return (
    <div
      data-slot="page-cover-picture"
      className={cn("absolute inset-0 size-full", className)}
      style={{ backgroundColor: coverDrawing(picture.drawing)?.ground }}
      {...props}
    >
      {src && !failed ? (
        <img
          ref={ref}
          src={src}
          srcSet={picture.srcSet}
          sizes={picture.sizes}
          alt={picture.alt}
          decoding="async"
          draggable={false}
          onLoad={onReady}
          onError={() => {
            setFailed(true);
            onReady();
          }}
          className="size-full object-cover"
        />
      ) : null}
    </div>
  );
}

type Phase = "still" | "waiting" | "opening" | "closing";

/**
 * `PageCover` — the cover above a page's title. Give it a `drawing` or a `src` and it opens, change it
 * and the new one fades in, take it away and it closes. It brings the space to the title with it, so
 * a page without a cover starts at its title.
 *
 * @example
 * <PageCover
 *   drawing={page.cover}
 *   actions={
 *     <>
 *       <PageCoverAction onClick={choose}><ImageIcon /> Change</PageCoverAction>
 *       <PageCoverAction onClick={shuffle}><Shuffle /> Shuffle</PageCoverAction>
 *       <PageCoverAction onClick={remove}><ImageOff /> Remove</PageCoverAction>
 *     </>
 *   }
 * />
 * <h1>{page.title}</h1>
 */
export function PageCover({
  drawing,
  src,
  srcSet,
  sizes,
  alt = "",
  tone,
  shape = "card",
  arrive = false,
  actions,
  actionsLabel = "Cover",
  onSettled,
  className,
  ...props
}: PageCoverProps) {
  const info = src ? undefined : coverDrawing(drawing);
  const id = src ? `src:${src}` : info ? `drawing:${info.name}` : null;
  const wanted: Picture | null = id
    ? { id, drawing: info?.name, src: src ?? undefined, srcSet, sizes, alt }
    : null;

  // The pictures in the band, the lowest first: the one that shows and, over it, the one that comes.
  const [layers, setLayers] = React.useState<Picture[]>(wanted ? [wanted] : []);
  const [phase, setPhase] = React.useState<Phase>(
    wanted && arrive ? "waiting" : "still",
  );
  const [ready, setReady] = React.useState<string | null>(null);

  const top = layers.at(-1);
  if (wanted && top?.id !== wanted.id) {
    if (!top) {
      setLayers([wanted]);
      setPhase("waiting");
    } else {
      // Changed twice in a row: the one that never came makes room, and so does it all on the way back.
      setLayers(layers[0]!.id === wanted.id ? [wanted] : [layers[0]!, wanted]);
      if (phase === "closing") setPhase("still");
    }
  } else if (!wanted && top && phase === "waiting") {
    setLayers([]);
    setPhase("still");
  } else if (!wanted && top && phase !== "closing") {
    setPhase("closing");
  } else if (wanted && phase === "closing") {
    setPhase("still");
  }
  if (phase === "waiting" && top && ready === top.id) setPhase("opening");

  // How high the band stands by itself, for the two moments that move its height.
  const root = React.useRef<HTMLDivElement>(null);
  const band = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (phase === "still" || !root.current || !band.current) return;
    root.current.style.setProperty(
      "--cover-height",
      `calc(${band.current.offsetHeight}px + var(--spacing) * 5)`,
    );
  }, [phase]);

  if (!top) return null;
  return (
    <div
      data-slot="page-cover"
      data-shape={shape}
      data-phase={phase}
      data-tone={src ? (tone ?? "light") : info?.tone}
      {...props}
      className={cn("w-full", className)}
    >
      <div
        ref={root}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return;
          if (phase === "closing") {
            setLayers([]);
            setPhase("still");
            setReady(null);
            onSettled?.(false);
          } else if (phase === "opening") {
            setPhase("still");
            onSettled?.(true);
          }
        }}
        className={cn(
          "group/cover flex flex-col",
          phase === "waiting" && "h-0 overflow-hidden",
          phase === "opening" && "motion-cover-open overflow-hidden",
          phase === "closing" && "motion-cover-close overflow-hidden",
        )}
      >
        <div
          data-slot="page-cover-band"
          className={cn(
            "@container/cover relative isolate min-h-0 overflow-hidden",
            shape === "card" && "rounded-card",
          )}
        >
          <div
            ref={band}
            className={cn(
              "relative w-full",
              // As wide as its page and never a sliver or a wall: the drawings crop to their middle.
              shape === "card"
                ? "aspect-17/5 max-h-65 min-h-37.5"
                : "aspect-8/5 max-h-65 min-h-44",
              phase === "opening" && "motion-cover-settle",
            )}
          >
            {layers.map((picture, i) => (
              <Layer
                key={picture.id}
                picture={picture.id === wanted?.id ? wanted : picture}
                onReady={() => setReady(picture.id)}
                onAnimationEnd={(event) => {
                  event.stopPropagation();
                  setLayers((all) =>
                    all.at(-1)?.id === picture.id ? [picture] : all,
                  );
                }}
                className={
                  i > 0
                    ? ready === picture.id
                      ? "motion-cover-fade"
                      : "opacity-0"
                    : undefined
                }
              />
            ))}
          </div>
          {actions && wanted ? (
            <div
              role="group"
              aria-label={actionsLabel}
              data-slot="page-cover-actions"
              className="absolute end-3 bottom-3 flex max-w-[calc(100%-1.5rem)] items-center rounded-block border border-popover-border surface-popup bg-popover p-1 text-popover-foreground opacity-0 shadow-md transition-opacity duration-quick ease-standard group-hover/cover:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100 print:hidden"
            >
              {actions}
            </div>
          ) : null}
        </div>
        <div aria-hidden="true" className="h-5 shrink-0" />
      </div>
    </div>
  );
}

/**
 * Props for `PageCoverAction`: a `Button`'s.
 *
 * @example
 * <PageCoverAction onClick={shuffle}><Shuffle /> Shuffle</PageCoverAction>
 */
export type PageCoverActionProps = Omit<
  React.ComponentProps<typeof Button>,
  "variant" | "size"
>;

/**
 * One thing to do with the cover: an icon and a word, in `PageCover`'s `actions`.
 *
 * @example
 * <PageCoverAction onClick={remove}><ImageOff /> Remove</PageCoverAction>
 */
export function PageCoverAction({ className, ...props }: PageCoverActionProps) {
  return (
    <Button
      data-slot="page-cover-action"
      variant="ghost"
      className={cn(
        // On a band too narrow for both, the word stays and its icon goes.
        "rounded-segment @max-xs/cover:not-[[aria-label]]:[&>svg]:hidden",
        className,
      )}
      {...props}
    />
  );
}
