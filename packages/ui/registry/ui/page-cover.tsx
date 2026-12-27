// @vegastack page-cover@0.205.10 sha256-+Sjl4BA9bHRBErMJdr3UUmac7S4PLpa0yY1WJRFJCcs=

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
the picture settles from slightly larger (`motion-cover-open`, 800 ms; on its ground when the picture
takes longer than a moment to load), a new cover fades over the old
one (`motion-cover-fade`, 400 ms), and one that is taken away closes again. A page that is opened with
its cover shows it at once. With reduced motion every one of them is simply there. A picture that
can't be loaded still takes its place, as a neutral ground: the one before it never stays under a
name that isn't its own.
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
   * `data-tone` once it shows; until then what shows still says its own. A picture that can't be loaded
   * has none: its ground is the page's own neutral.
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
  /**
   * Where the focus goes when the cover is taken away by keyboard from its own actions, once it has
   * closed: often the button that adds one. By default the element after the cover, the page's title. A
   * press with the mouse moves no focus.
   * @default undefined
   */
  finalFocus?:
    | React.RefObject<HTMLElement | null>
    | (() => HTMLElement | null | undefined);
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
  tone: CoverTone;
}

/**
 * One picture of the band. The one on top says once when it can be seen, or that it can't: then its
 * own neutral ground is what there is to see.
 */
function Layer({
  picture,
  onReady,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  picture: Picture;
  /** Only the top one has it: a picture under it that loads late says nothing about the band. */
  onReady?: (failed: boolean) => void;
}) {
  const [state, setState] = React.useState<"loading" | "shown" | "failed">(
    "loading",
  );
  const drawn = useCoverPicture(picture.drawing, () => setState("failed"));
  const src = picture.src ?? drawn;
  // A drawing that could not be fetched has come after all: another cover asked for it again.
  const [had, setHad] = React.useState(drawn);
  if (had !== drawn) {
    setHad(drawn);
    if (drawn) setState("loading");
  }
  const report = React.useEffectEvent((failed: boolean) => onReady?.(failed));
  const top = onReady !== undefined;
  React.useEffect(() => {
    if (top && state !== "loading") report(state === "failed");
  }, [top, state]);
  // A picture that came with the page's HTML loads, or fails, before React listens.
  const ref = React.useCallback((img: HTMLImageElement | null) => {
    if (!img?.complete) return;
    let here = true;
    img.decode().then(
      () => here && setState("shown"),
      () => here && setState("failed"),
    );
    return () => {
      here = false;
    };
  }, []);
  const ground = coverDrawing(picture.drawing)?.ground;
  return (
    <div
      data-slot="page-cover-picture"
      className={cn(
        "absolute inset-0 size-full",
        !ground && state !== "shown" && "bg-muted",
        className,
      )}
      style={{ backgroundColor: ground }}
      {...props}
    >
      {src && state !== "failed" ? (
        <img
          ref={ref}
          src={src}
          srcSet={picture.srcSet}
          sizes={picture.sizes}
          alt={picture.alt}
          decoding="async"
          draggable={false}
          onLoad={() => setState("shown")}
          onError={() => setState("failed")}
          className="size-full object-cover"
        />
      ) : null}
    </div>
  );
}

/** Puts the focus on an element that may not take it by itself, as a title: the next Tab goes on from there. */
function focusOn(element: HTMLElement) {
  element.focus({ preventScroll: true });
  if (element.ownerDocument.activeElement === element) return;
  element.tabIndex = -1;
  element.addEventListener("blur", () => element.removeAttribute("tabindex"), {
    once: true,
  });
  element.focus({ preventScroll: true });
}

/** How long a band waits for its picture before it opens without it, in ms. */
const WAIT = 400;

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
  finalFocus,
  onSettled,
  className,
  ...props
}: PageCoverProps) {
  const info = src ? undefined : coverDrawing(drawing);
  const id = src ? `src:${src}` : info ? `drawing:${info.name}` : null;
  const wanted: Picture | null = id
    ? {
        id,
        drawing: info?.name,
        src: src ?? undefined,
        srcSet,
        sizes,
        alt,
        tone: info?.tone ?? tone ?? "light",
      }
    : null;

  // The pictures in the band, the lowest first: the one that shows and, over it, the one that comes.
  const [layers, setLayers] = React.useState<Picture[]>(wanted ? [wanted] : []);
  const [phase, setPhase] = React.useState<Phase>(
    wanted && arrive ? "waiting" : "still",
  );
  // The picture that last came to the top and could be seen, or could not be loaded.
  const [ready, setReady] = React.useState<{
    id: string;
    failed: boolean;
  } | null>(null);

  const top = layers.at(-1);
  if (wanted && top?.id !== wanted.id) {
    if (!top) {
      setLayers([wanted]);
      setPhase("waiting");
    } else {
      // Changed twice in a row: the one that shows by now is what the next one fades over. One that
      // never came makes room, and so does it all on the way back.
      const base = ready?.id === top.id ? top : layers[0]!;
      setLayers(base.id === wanted.id ? [wanted] : [base, wanted]);
      if (phase === "closing") setPhase("still");
    }
  } else if (wanted && top && top.tone !== wanted.tone) {
    // An own picture's tone can come after it, and stays with it under the next one.
    setLayers([...layers.slice(0, -1), wanted]);
  } else if (!wanted && top && phase === "waiting") {
    setLayers([]);
    setPhase("still");
  } else if (!wanted && top && phase !== "closing") {
    setPhase("closing");
  } else if (wanted && phase === "closing") {
    setPhase("still");
  }
  if (phase === "waiting" && top && ready?.id === top.id) setPhase("opening");
  // A picture that takes its time doesn't hold up the page: the band opens on its ground.
  React.useEffect(() => {
    if (phase !== "waiting") return;
    const open = setTimeout(
      () => setPhase((now) => (now === "waiting" ? "opening" : now)),
      WAIT,
    );
    return () => clearTimeout(open);
  }, [phase]);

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

  // Taken away from its own actions: they stay, out of reach, until the band has closed, and then the
  // focus goes on to the title instead of falling back to the start of the page.
  const group = React.useRef<HTMLDivElement>(null);
  const held = React.useRef(false);
  React.useLayoutEffect(() => {
    if (phase !== "closing") return;
    const now = document.activeElement;
    // By keyboard alone: after a press with the mouse a caret in the title would be a surprise.
    held.current = Boolean(
      now?.matches(":focus-visible") &&
      (group.current?.contains(now) ||
        group.current?.querySelector("[data-popup-open]")),
    );
  }, [phase]);
  const release = () => {
    const now = document.activeElement;
    const lost =
      !now || now === document.body || group.current?.contains(now) === true;
    if (!held.current || !lost) return;
    held.current = false;
    const after = root.current?.parentElement?.nextElementSibling;
    // After the band is out of the page, and what the host puts in its place is in it.
    requestAnimationFrame(() => {
      const target =
        (typeof finalFocus === "function"
          ? finalFocus()
          : finalFocus?.current) ?? after;
      if (target instanceof HTMLElement && target.isConnected) focusOn(target);
    });
  };

  if (!top) return null;
  // The tone of what there is to see: the picture under one that is still loading, a drawing's ground from
  // the start, and an own picture once it shows. The page's own neutral has none.
  const seen = ready?.id === top.id || layers.length === 1 ? top : layers[0]!;
  const settled = ready?.id === seen.id;
  const shownTone =
    settled && ready.failed && !seen.drawing
      ? undefined
      : settled || seen.drawing
        ? seen.tone
        : undefined;
  return (
    <div
      data-slot="page-cover"
      data-shape={shape}
      data-phase={phase}
      data-tone={shownTone}
      {...props}
      className={cn("w-full", className)}
    >
      <div
        ref={root}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return;
          if (phase === "closing") {
            release();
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
                onReady={
                  i === layers.length - 1
                    ? (failed) => setReady({ id: picture.id, failed })
                    : undefined
                }
                onAnimationEnd={(event) => {
                  event.stopPropagation();
                  setLayers((all) =>
                    all.at(-1)?.id === picture.id ? [picture] : all,
                  );
                }}
                className={
                  i > 0
                    ? ready?.id === picture.id
                      ? "motion-cover-fade"
                      : "opacity-0"
                    : undefined
                }
              />
            ))}
          </div>
          {actions && (wanted || phase === "closing") ? (
            <div
              ref={group}
              role="group"
              inert={!wanted}
              aria-label={actionsLabel}
              data-slot="page-cover-actions"
              className="absolute end-3 bottom-3 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center rounded-block border border-popover-border surface-popup bg-popover p-1 text-popover-foreground opacity-0 shadow-md transition-opacity duration-quick ease-standard group-hover/cover:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100 print:hidden"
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
        // On a band too narrow for both, the word stays and its icon goes; on a phone's narrowest the sides close up.
        "rounded-segment @max-xs/cover:not-[[aria-label]]:[&>svg]:hidden @max-2xs/cover:px-1.5",
        className,
      )}
      {...props}
    />
  );
}
