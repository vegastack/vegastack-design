// @vegastack deck-preview@0.205.10 sha256-O8Wxbbi5XpM6+CCN8lMn8uUYEOuUzwVFhXOE0pHubl0=

"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "@vegastack/design";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  PresentationIcon,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { ThreadBlock } from "@/components/ui/thread-block";
import { Dialog, DialogPortal } from "@/components/ui/dialog";
import { useShownText } from "@/components/ui/inline-chip";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { useModalInert } from "@/components/ui/use-modal-inert";

/* ---
A deck is shown from slides the HOST provides — this file never opens a .pptx. The host reads the
deck (the web app reads its slides' words off the page's thread, inside its caps, and can render a
page as a picture) and hands over `DeckSlide`s: a title and lines, or a picture of the slide. A
deck the host can't read is not a deck here: show the file card (`FilePreview`) instead.

Three parts share the slide face: `DeckPreview` (the chat's card: header line, cover, the other
slides as thumbnails, Present last), `DeckPresenter` (the deck full screen, a slide at a time) and
`FileViewer`'s deck stage (every slide, one after another, with Present in its header).

A slide's words are the agent's or a person's: they render through `useShownText`, so a mention of
something the reader may not open shows as restricted, never its name.
--- */

/** One slide, as the host read it. */
export type DeckSlide = {
  /** The slide's title (its first text). */
  title?: string;
  /** The slide's other lines, in order. */
  lines?: readonly string[];
  /**
   * A picture of the slide the host rendered — a page image. When given it is the slide; the title
   * is its text alternative.
   */
  image?: { src: string; srcSet?: string; alt?: string } | null;
};

/** Props accepted by `DeckSlideFace`. */
export interface DeckSlideFaceProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The slide to draw. */
  slide: DeckSlide;
  /**
   * The deck's first slide: its title centred low with the first line under it.
   * @default false
   */
  cover?: boolean;
  /**
   * Every word shown (the viewer, Present): a slide with more than fits scrolls. Off, a clipped
   * thumbnail.
   * @default false
   */
  whole?: boolean;
}

// The face steps its type with its own width (container queries), so a cover tile in a card and a
// slide full screen read the same.
const TITLE =
  "text-xs/tight font-semibold @xs/slide:text-sm/tight @md/slide:text-lg @2xl/slide:text-2xl @5xl/slide:text-4xl";
const COVER_TITLE =
  "text-sm/tight font-semibold @xs/slide:text-base/tight @md/slide:text-2xl @2xl/slide:text-4xl @5xl/slide:text-6xl";
const LINE =
  "text-xs/snug @md/slide:text-sm @2xl/slide:text-base @5xl/slide:text-2xl";
const PAD = "p-2 @xs/slide:p-3 @md/slide:p-6 @2xl/slide:p-10 @5xl/slide:p-16";

/** Keys a scrolling slide keeps for itself while it has focus. */
const VERTICAL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

/**
 * `DeckSlideFace` — one slide in its 16:9 box, in the page's ink at the box's scale. A picture the
 * host rendered fills it; otherwise the cover centres its title with the first line under it, and
 * any other slide has its title on top and its lines as bullets.
 *
 * @example
 * <DeckSlideFace slide={slides[0]} cover />
 */
export function DeckSlideFace({
  slide,
  cover = false,
  whole = false,
  className,
  ...props
}: DeckSlideFaceProps) {
  const shown = useShownText();
  const title = slide.title ? shown(slide.title) : "";
  const lines = (slide.lines ?? []).map((line) => shown(line));
  return (
    <div
      data-slot="deck-slide"
      data-cover={cover ? "" : undefined}
      className={cn(
        "@container/slide relative aspect-video w-full min-w-0 overflow-hidden rounded-block border border-border bg-background text-foreground",
        className,
      )}
      {...props}
    >
      {slide.image ? (
        <img
          src={slide.image.src}
          srcSet={slide.image.srcSet}
          alt={slide.image.alt ? shown(slide.image.alt) : title}
          loading="lazy"
          decoding="async"
          className="size-full object-contain"
        />
      ) : cover ? (
        <div
          className={cn(
            "flex size-full flex-col justify-center gap-1",
            PAD,
            whole && "relative overflow-y-auto",
          )}
          data-slide-scroll={whole ? "" : undefined}
          // A cover with more than fits scrolls, by keyboard too.
          tabIndex={whole ? 0 : undefined}
        >
          <p className={cn(COVER_TITLE, !whole && "line-clamp-2")}>
            {title || "Untitled deck"}
          </p>
          {(whole ? lines : lines.slice(0, 1)).map((line, i) => (
            <p
              key={i}
              className={cn(
                LINE,
                "text-muted-foreground",
                !whole && "line-clamp-2",
              )}
            >
              {line}
            </p>
          ))}
        </div>
      ) : (
        <div
          className={cn(
            "flex size-full flex-col gap-1 @md/slide:gap-3",
            PAD,
            whole && "relative overflow-y-auto",
          )}
          data-slide-scroll={whole ? "" : undefined}
          // A slide with more than fits scrolls, by keyboard too: nothing on it is ever cut.
          tabIndex={whole ? 0 : undefined}
        >
          <p className={cn(TITLE, !whole && "line-clamp-2")}>
            {title || "Untitled slide"}
          </p>
          <ul
            className={cn(
              // A thumbnail too small to read its lines shows only the title; a whole slide
              // always shows them.
              "flex-col gap-0.5 @md/slide:gap-1.5",
              whole ? "flex" : "hidden @3xs/slide:flex",
              LINE,
              !whole && "min-h-0 overflow-hidden",
            )}
          >
            {lines.map((line, i) => (
              <li key={i} className="flex gap-1.5">
                <span aria-hidden="true" className="text-muted-foreground">
                  •
                </span>
                <span className="min-w-0">{line}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Props accepted by `DeckPresenter`. */
export interface DeckPresenterProps {
  /** The deck's slides. */
  slides: readonly DeckSlide[];
  /** The deck's name: the presenter's accessible name ("Presenting <name>") and its footer. */
  name: string;
  /** Whether the deck is presenting. */
  open: boolean;
  /** Called with `false` when the presentation ends (Esc, ×, leaving full screen). */
  onOpenChange: (open: boolean) => void;
  /**
   * The slide it starts on (0-based), read each time it opens.
   * @default 0
   */
  startAt?: number;
  /**
   * Called with the slide shown, as the presenter moves.
   * @default undefined
   */
  onSlideChange?: (index: number) => void;
  /**
   * Draws the slide at `index` over the whole screen, in place of `slides`' own face — a rendered
   * page of the deck's PDF. `go` moves to another slide (a link on this one).
   * @default undefined
   */
  renderSlide?: (index: number, go: (index: number) => void) => React.ReactNode;
}

/** How long the pointer rests before the presenter's bar and the pointer itself hide. */
const REST_MS = 2_000;
/** A sideways drag longer than this turns the slide. */
const SWIPE_PX = 48;

/** The keys that move a presentation, and where to. */
function presentStep(key: string, index: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
    case "PageDown":
    case " ":
    case "Enter":
      return Math.min(count - 1, index + 1);
    case "ArrowLeft":
    case "ArrowUp":
    case "PageUp":
    case "Backspace":
      return Math.max(0, index - 1);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/**
 * `DeckPresenter` — the deck full screen, a slide at a time, on black. →, ↓, Page Down, Space, Enter,
 * a click or a swipe go on; ←, ↑, Page Up and Backspace go back; Home and End jump; Esc ends. Its bar
 * and the pointer hide while the pointer rests. It asks the browser for full screen and ends when
 * the reader leaves it; the fixed stage covers the window either way. Focus returns to whatever
 * started it.
 *
 * @example
 * const [presenting, setPresenting] = React.useState(false);
 * <Button onClick={() => setPresenting(true)}>Present</Button>
 * <DeckPresenter slides={slides} name="Q3 review.pptx" open={presenting} onOpenChange={setPresenting} />
 */
export function DeckPresenter({
  slides,
  name,
  open,
  onOpenChange,
  startAt = 0,
  onSlideChange,
  renderSlide,
}: DeckPresenterProps) {
  const count = slides.length;
  const [index, setIndex] = React.useState(startAt);
  const [wasOpen, setWasOpen] = React.useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) setIndex(Math.max(0, Math.min(count - 1, startAt)));
  }
  const shownIndex = Math.max(0, Math.min(count - 1, index));
  // State, not a ref alone: the portal mounts the popup a render after `open` turns true.
  const popup = React.useRef<HTMLDivElement | null>(null);
  const [element, setElement] = React.useState<HTMLDivElement | null>(null);
  const popupRef = React.useCallback((node: HTMLDivElement | null) => {
    popup.current = node;
    setElement(node);
  }, []);
  // As every dialog: while it closes, no key or press in it does anything.
  const guardedRef = useModalInert<HTMLDivElement>({ ref: popupRef });
  const { announce, Announcer } = useAnnouncer();
  const changeRef = React.useRef(onOpenChange);
  React.useLayoutEffect(() => {
    changeRef.current = onOpenChange;
  });

  const go = (next: number) => {
    if (next === shownIndex || next < 0 || next >= count) return;
    setIndex(next);
    onSlideChange?.(next);
    announce(`Slide ${next + 1} of ${count}`);
  };

  // The bar and the pointer show while the pointer moves, and for a moment after.
  const [resting, setResting] = React.useState(false);
  const rest = React.useRef<number | undefined>(undefined);
  const wake = React.useCallback(() => {
    setResting(false);
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setResting(true), REST_MS);
  }, []);
  React.useEffect(() => {
    if (!open) return;
    wake();
    return () => window.clearTimeout(rest.current);
  }, [open, wake]);

  // A press turns the slide; a drag selects words, or on a touch screen swipes.
  const press = React.useRef<{ x: number; y: number } | null>(null);
  const onStageClick = (event: React.MouseEvent) => {
    const from = press.current;
    press.current = null;
    if ((event.target as HTMLElement).closest("a, button")) return;
    if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > 8)
      return;
    go(shownIndex + 1);
  };
  const onStageUp = (event: React.PointerEvent) => {
    const from = press.current;
    if (!from || event.pointerType === "mouse") return;
    const x = event.clientX - from.x;
    if (
      Math.abs(x) < SWIPE_PX ||
      Math.abs(x) < Math.abs(event.clientY - from.y)
    )
      return;
    go(shownIndex + (x < 0 ? 1 : -1));
  };

  // Full screen where the browser allows it; leaving full screen ends the presentation.
  React.useEffect(() => {
    if (!open || !element) return;
    let entered = false;
    const left = () => {
      // Its own full screen: the viewer it started from may be holding one of its own under it.
      if (document.fullscreenElement === element) entered = true;
      else if (entered) changeRef.current(false);
    };
    document.addEventListener("fullscreenchange", left);
    void element.requestFullscreen?.().catch(() => {
      // Refused while another part holds the full screen: that part would cover the presenter.
      if (element.isConnected && document.fullscreenElement)
        void document.exitFullscreen().catch(() => undefined);
    });
    return () => {
      document.removeEventListener("fullscreenchange", left);
      // Only a full screen the presenter itself holds is left; another part's stays.
      if (document.fullscreenElement === element)
        void document.exitFullscreen().catch(() => undefined);
    };
  }, [open, element]);

  const slide = slides[shownIndex];
  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogPortal>
        <DialogPrimitive.Popup
          ref={guardedRef}
          data-slot="deck-presenter"
          initialFocus={popup}
          aria-label={`Presenting ${name}`}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            const target = event.target as HTMLElement;
            // A focused control keeps Space and Enter for itself.
            if (
              (event.key === " " || event.key === "Enter") &&
              target.closest("button, a[href]")
            )
              return;
            // A focused slide with more than fits keeps the vertical keys to scroll itself.
            const scroller = target.closest<HTMLElement>("[data-slide-scroll]");
            if (
              scroller &&
              scroller.scrollHeight > scroller.clientHeight &&
              VERTICAL_KEYS.has(event.key)
            )
              return;
            const next = presentStep(event.key, shownIndex, count);
            if (next === null) return;
            event.preventDefault();
            go(next);
          }}
          onPointerMove={wake}
          onPointerDown={wake}
          onFocus={wake}
          className={cn(
            "dark fixed inset-0 z-50 bg-black text-foreground outline-none data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
            resting && "cursor-none",
          )}
        >
          <div
            data-slot="deck-presenter-stage"
            onPointerDown={(event) => {
              press.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={onStageUp}
            onClick={onStageClick}
            className="flex size-full touch-pan-y items-center justify-center"
          >
            {renderSlide ? (
              renderSlide(shownIndex, go)
            ) : slide ? (
              <div className="w-full max-w-[min(100%,calc(100dvh*16/9))]">
                <DeckSlideFace
                  key={shownIndex}
                  slide={slide}
                  cover={shownIndex === 0}
                  whole
                  aria-label={`Slide ${shownIndex + 1} of ${count}`}
                  role="group"
                  className="rounded-none border-0"
                />
              </div>
            ) : null}
          </div>
          <div
            data-slot="deck-presenter-bar"
            data-resting={resting ? "" : undefined}
            className="absolute inset-x-0 bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] mx-auto flex w-fit items-center gap-1 rounded-capsule border border-popover-border surface-popup bg-popover/90 corner-scope p-1 text-popover-foreground shadow-md backdrop-blur-sm transition-opacity duration-state ease-standard data-resting:not-has-focus-visible:pointer-events-none data-resting:not-has-focus-visible:opacity-0"
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Previous slide"
              disabled={shownIndex === 0}
              onClick={() => go(shownIndex - 1)}
              className="pointer-coarse:size-11"
            >
              <ChevronLeftIcon className="rtl:rotate-180" />
            </Button>
            <span
              data-slot="deck-presenter-count"
              className="min-w-12 text-center text-small tabular-nums"
            >
              {count ? `${shownIndex + 1} / ${count}` : ""}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Next slide"
              disabled={shownIndex >= count - 1}
              onClick={() => go(shownIndex + 1)}
              className="pointer-coarse:size-11"
            >
              <ChevronRightIcon className="rtl:rotate-180" />
            </Button>
            <span aria-hidden className="mx-1 h-4 w-px bg-border" />
            <DialogPrimitive.Close
              data-slot="deck-presenter-end"
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="End the presentation"
                  className="pointer-coarse:h-11"
                />
              }
            >
              Exit
            </DialogPrimitive.Close>
          </div>
          <Announcer />
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

/** Props accepted by `DeckPreview`. */
export interface DeckPreviewProps extends Omit<
  React.ComponentProps<"section">,
  "children" | "title"
> {
  /** The deck's file name. */
  name: string;
  /** The slides, or `null` while the host is still reading them. */
  slides: readonly DeckSlide[] | null;
  /** The download URL (attachment disposition). */
  downloadHref: string;
  /**
   * Opens the deck in the viewer, at a slide (0-based) — the cover or a thumbnail.
   * @default undefined
   */
  onOpen?: (slide: number) => void;
  /**
   * Present the deck. Without it the card presents its own `slides` with `DeckPresenter`; pass it
   * to present differently (read the deck afresh first, say).
   * @default undefined
   */
  onPresent?: () => void;
  /**
   * More actions after Present and Open: Open in Google Slides, Save to Library.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * How many of the other slides show as thumbnails under the cover before "+N".
   * @default 6
   */
  maxThumbnails?: number;
}

/**
 * `DeckPreview` — a deck an agent made, as a chat card: the header line (glyph · name · slide count
 * · Download), the cover slide, the other slides as a row of thumbnails, then Open and, last,
 * Present. The cover and each thumbnail open the viewer at that slide; Present shows it full screen.
 * While the host reads the deck the cover is a skeleton; a deck it can't read is `FilePreview`, not
 * this.
 *
 * @example
 * <DeckPreview
 *   name="Q3 review.pptx"
 *   slides={slides}
 *   downloadHref={file.downloadHref}
 *   onOpen={(slide) => openViewer(file.id, slide)}
 * />
 */
export function DeckPreview({
  name,
  slides,
  downloadHref,
  onOpen,
  onPresent,
  actions,
  maxThumbnails = 6,
  className,
  ...props
}: DeckPreviewProps) {
  const [presenting, setPresenting] = React.useState(false);
  const count = slides?.length ?? null;
  const rest = slides ? slides.slice(1, 1 + maxThumbnails) : [];
  const more = slides ? Math.max(0, slides.length - 1 - rest.length) : 0;
  const cover = slides?.[0];
  return (
    <ThreadBlock
      data-deck=""
      aria-label={`Deck ${name}`}
      className={cn("max-w-140 motion-enter-up", className)}
      icon={<PresentationIcon aria-hidden="true" />}
      title={name}
      meta={count === null ? null : `${count} slide${count === 1 ? "" : "s"}`}
      aside={
        <a
          href={downloadHref}
          download
          data-slot="deck-preview-download"
          aria-label={`Download ${name}`}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <DownloadIcon />
        </a>
      }
      actions={
        <>
          {actions}
          {onOpen ? (
            <Button size="sm" variant="ghost" onClick={() => onOpen(0)}>
              Open
            </Button>
          ) : null}
          <Button
            size="sm"
            disabled={!slides?.length}
            data-slot="deck-preview-present"
            onClick={() => (onPresent ? onPresent() : setPresenting(true))}
          >
            <PresentationIcon data-icon="inline-start" />
            Present
          </Button>
        </>
      }
      {...props}
    >
      <div
        data-slot="deck-preview-body"
        className="flex min-w-0 flex-col gap-2"
      >
        {cover ? (
          onOpen ? (
            <Button
              variant="ghost"
              aria-label={`Open ${name}`}
              onClick={() => onOpen(0)}
              className="block h-auto w-full rounded-block p-0 text-start font-normal whitespace-normal"
            >
              <DeckSlideFace slide={cover} cover />
            </Button>
          ) : (
            <DeckSlideFace slide={cover} cover />
          )
        ) : (
          <Skeleton
            data-slot="deck-preview-loading"
            className="aspect-video w-full rounded-block"
          />
        )}
        {rest.length ? (
          <ol
            data-slot="deck-preview-slides"
            aria-label="Slides"
            className="relative -mx-1 flex snap-x snap-mandatory scroll-fade-x scrollbar-none gap-2 overflow-x-auto overscroll-x-contain px-1 pb-0.5"
          >
            {rest.map((slide, i) => (
              <li key={i} className="w-28 shrink-0 snap-start">
                {onOpen ? (
                  <Button
                    variant="ghost"
                    aria-label={`Open slide ${i + 2}`}
                    onClick={() => onOpen(i + 1)}
                    className="block h-auto w-full rounded-block p-0 text-start font-normal whitespace-normal"
                  >
                    <DeckSlideFace slide={slide} />
                  </Button>
                ) : (
                  <DeckSlideFace slide={slide} />
                )}
              </li>
            ))}
            {more ? (
              <li
                data-slot="deck-preview-more"
                className="flex aspect-video w-28 shrink-0 snap-start items-center justify-center rounded-block bg-muted text-xs text-muted-foreground tabular-nums"
              >
                +{more}
              </li>
            ) : null}
          </ol>
        ) : null}
      </div>
      {slides && !onPresent ? (
        <DeckPresenter
          slides={slides}
          name={name}
          open={presenting}
          onOpenChange={setPresenting}
        />
      ) : null}
    </ThreadBlock>
  );
}
