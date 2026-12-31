// @vegastack attachment@0.235.0 sha256-l53cykAl+XW/NXEiIJtSeJxbgv91zqOelGHXr/xiNd4=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, mergeRefs } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import type {
  FileViewerItem,
  FileViewerProps,
} from "@/components/ui/file-viewer";
import { RECORD_CARD_SURFACE_CLASS } from "@/components/ui/media-card";
import { ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  tileColumnClasses,
  tileCornerClasses,
  tileGridClasses,
  tileGroupClass,
  tileOverlayButtonClasses,
  tileScrollRowClasses,
} from "@/lib/tile-overlay";

// The full-screen viewer is its own chunk, loaded the first time a tile opens it.
const LazyFileViewer = React.lazy(() =>
  import("@/components/ui/file-viewer").then((module) => ({
    default: module.FileViewer,
  })),
);

/** What a part inside an `Attachment` needs to know about its tile. */
const AttachmentTileContext = React.createContext<{
  orientation: "horizontal" | "vertical";
}>({ orientation: "horizontal" });

/**
 * One registered part: the file id it committed with (what liveness is judged by), its latest
 * file, and its node (for reading order).
 */
type PreviewEntry = {
  id: string;
  file: () => FileViewerItem;
  node: () => HTMLElement | null;
};

/** The nearest preview scope: the tiles that register with it page through one viewer. */
// `AttachmentGroup layout="cards"` tells its tiles to wear the record-card surface.
const AttachmentCardsContext = React.createContext(false);

const AttachmentPreviewContext = React.createContext<{
  enabled: boolean;
  register: (key: string, entry: PreviewEntry) => () => void;
  open: (key: string) => void;
  loadPreview?: FileViewerProps["loadPreview"];
} | null>(null);

/** What `AttachmentPreview` passes through to its viewer: everything but the files and paging. */
type AttachmentPreviewViewerOptions = Omit<
  FileViewerProps,
  "items" | "index" | "onIndexChange" | "onOpenChange" | "loadPreview" | "mode"
> & {
  /**
   * `overlay` or `side`: a scope's viewer closes when its file leaves, which `page` never does.
   * @default "overlay"
   */
  mode?: "overlay" | "side";
};

/** What `AttachmentPreview`'s `onOpenChange` is told besides `open`. */
type AttachmentPreviewOpenChangeDetails = {
  /** The file the viewer opens at, or was showing when it closed. */
  item: FileViewerItem;
  /**
   * Hold the change: the viewer stays as it is until the returned function runs. For a View
   * Transition, `document.startViewTransition(() => flushSync(apply))`.
   */
  defer: () => () => void;
};

/** Each registered file by id, the newest registration winning (the map keeps their order). */
function newestFiles(
  entries: ReadonlyMap<string, PreviewEntry>,
): Map<string, FileViewerItem> {
  const newest = new Map<string, FileViewerItem>();
  for (const entry of entries.values()) newest.set(entry.id, entry.file());
  return newest;
}

/**
 * The scope's files in reading order, one entry per file: the same file shown twice (two messages
 * in a thread) pages once, where it first appears, as its newest registration.
 */
function scopeFiles(
  entries: ReadonlyMap<string, PreviewEntry>,
): FileViewerItem[] {
  const newest = newestFiles(entries);
  const seen = new Set<string>();
  return [...entries.values()]
    .sort((a, b) => byDocumentOrder(a.node(), b.node()))
    .flatMap((entry) => {
      if (seen.has(entry.id)) return [];
      seen.add(entry.id);
      return [newest.get(entry.id)!];
    });
}

/** Document order, so the viewer pages through the tiles the way they read. */
function byDocumentOrder(a: HTMLElement | null, b: HTMLElement | null) {
  if (!a || !b || a === b) return 0;
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1;
}

/**
 * `AttachmentPreview` — a preview scope. Every `Attachment` with a `file` inside it opens ONE
 * `FileViewer` that pages through all of them in document order: images, PDFs, and a download
 * card for anything else. `AttachmentGroup` is a scope of its own unless one wraps it, so wrap
 * several groups (a record's file sections) or a `SortableList` of tiles in one to page across
 * them. `disabled` turns the tiles back into plain cards.
 *
 * Any other part joins the same viewer through `useAttachmentPreviewItem` — `FilePreview` and
 * `MediaGroup` do, and a `VideoPlayer` or `AudioPlayer` the host wraps — so one scope around a
 * chat is one viewer for every file in it (API-60). A file whose part leaves the page (the reader
 * lost access, it was deleted) leaves the open viewer too. `viewer` passes the viewer's own
 * options through — a chat's "In this chat" rail (`rail: { files: true }`, `railSide: "start"`),
 * the phone drawer (`phoneLayout: "drawer"`), a View Transition hook. The same file joined twice
 * (one file in two messages) pages once, where it first appears, and either part opens it.
 * `onOpenChange` tells the host the viewer is opening or closing, and on which file, so it can run
 * the View Transition back into that file's tile.
 *
 * @example
 * <AttachmentPreview>
 *   <AttachmentGroup layout="tiles">{drawings.map(tile)}</AttachmentGroup>
 *   <AttachmentGroup layout="tiles">{photos.map(tile)}</AttachmentGroup>
 * </AttachmentPreview>
 */
function AttachmentPreview({
  children,
  disabled = false,
  loadPreview,
  onOpenChange,
  viewer: viewerOptions,
}: {
  children?: React.ReactNode;
  /**
   * Leave the tiles inside as plain cards: no whole-tile open, no viewer.
   * @default false
   */
  disabled?: boolean;
  /**
   * The viewer's `loadPreview` — and the one `FilePreview` cards inside read their spreadsheet and
   * document previews through — for a host that parses Office files its own way (in a worker).
   * @default the built-in capped readers
   */
  loadPreview?: FileViewerProps["loadPreview"];
  /**
   * Called when the user opens the viewer (`true`, with the file it opens at) or closes it
   * (`false`, with the file it was showing), before the viewer changes — not when the file on
   * screen leaves the page. `details.defer()` holds the change and returns the function that
   * applies it: run that inside `document.startViewTransition` to morph the viewer back into
   * `item`'s tile. Do nothing (under reduced motion, say) and the viewer's own exit plays.
   * @default undefined
   */
  onOpenChange?: (
    open: boolean,
    details: AttachmentPreviewOpenChangeDetails,
  ) => void;
  /**
   * The scope's `FileViewer` options beyond the files it pages through: the rail (`files` for
   * "In this chat"), `railSide`, `phoneLayout` and `detents`, `mode` (`overlay` or `side`), header slots, `className`
   * and `ref`.
   * @default undefined
   */
  viewer?: AttachmentPreviewViewerOptions;
}) {
  const entries = React.useRef(new Map<string, PreviewEntry>());
  const [viewer, setViewer] = React.useState<{
    items: FileViewerItem[];
    index: number | null;
  } | null>(null);
  // Registrations changed: reconciled after the commit, once every part's cleanup and setup in it
  // has run, so a part re-registering (a new file, a new scope value) never drops out in between.
  const [registrations, setRegistrations] = React.useState(0);
  React.useEffect(() => {
    // A part left the page or now shows another file (access went away, it was deleted): its
    // old file leaves the viewer too.
    setViewer((current) => keepLive(current, newestFiles(entries.current)));
  }, [registrations]);
  const register = React.useCallback((key: string, entry: PreviewEntry) => {
    entries.current.set(key, entry);
    setRegistrations((n) => n + 1);
    return () => {
      entries.current.delete(key);
      setRegistrations((n) => n + 1);
    };
  }, []);
  const onOpenChangeRef = React.useRef(onOpenChange);
  React.useLayoutEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  });
  // Each open or close is a generation: a held change applies only while it is still the latest,
  // so a stale deferred close never closes a viewer opened after it.
  const generation = React.useRef(0);
  // Tells the host, which may hold the change for a View Transition; otherwise it applies now.
  const change = React.useCallback(
    (next: boolean, item: FileViewerItem, apply: () => void) => {
      const at = ++generation.current;
      const run = () => {
        if (at === generation.current) apply();
      };
      let deferred = false;
      onOpenChangeRef.current?.(next, {
        item,
        defer: () => {
          deferred = true;
          return run;
        },
      });
      if (!deferred) run();
    },
    [],
  );
  const open = React.useCallback(
    (key: string) => {
      const entry = entries.current.get(key);
      if (!entry) return;
      const id = entry.id;
      const opened = scopeFiles(entries.current).find((item) => item.id === id);
      if (!opened) return;
      // Read the page again when the change applies: a held open never brings back a file that
      // left in the meantime, and opens nothing if its own file left.
      change(true, opened, () => {
        const items = scopeFiles(entries.current);
        const index = items.findIndex((item) => item.id === id);
        if (index !== -1) setViewer({ items, index });
      });
    },
    [change],
  );
  const value = React.useMemo(
    () => ({ enabled: !disabled, register, open, loadPreview }),
    [disabled, register, open, loadPreview],
  );
  return (
    <AttachmentPreviewContext.Provider value={value}>
      {children}
      {viewer ? (
        // Stays mounted once used, so closing plays the viewer's own exit.
        <React.Suspense fallback={null}>
          <LazyFileViewer
            {...viewerOptions}
            loadPreview={loadPreview}
            items={viewer.items}
            index={viewer.index}
            onIndexChange={(index) =>
              setViewer((current) => current && { ...current, index })
            }
            onOpenChange={(open) => {
              const shown =
                open || viewer.index === null
                  ? undefined
                  : viewer.items[viewer.index];
              if (shown)
                change(false, shown, () =>
                  setViewer(
                    (current) => current && { ...current, index: null },
                  ),
                );
            }}
          />
        </React.Suspense>
      ) : null}
    </AttachmentPreviewContext.Provider>
  );
}

/**
 * The open viewer's files after the page changed under it: a file whose part left leaves the
 * viewer, and the viewer closes when the file on screen is one of them.
 */
function keepLive(
  viewer: { items: FileViewerItem[]; index: number | null } | null,
  live: ReadonlyMap<string, FileViewerItem>,
): { items: FileViewerItem[]; index: number | null } | null {
  if (!viewer) return viewer;
  // Each file that stays takes its newest registration (a renewed URL, its own `slide`).
  const items = viewer.items.flatMap((item) => {
    const newest = live.get(item.id);
    return newest ? [newest] : [];
  });
  if (
    items.length === viewer.items.length &&
    items.every((item, i) => item === viewer.items[i])
  )
    return viewer;
  const shown = viewer.index === null ? null : viewer.items[viewer.index];
  return {
    items,
    index:
      shown && live.has(shown.id)
        ? items.findIndex((item) => item.id === shown.id)
        : null,
  };
}

/**
 * Registers one part's file with the scope while it has one. The registration is keyed on the
 * file's id: a part that now shows another file leaves with the old one and joins with the new.
 * The entry reads the last committed file, never a render-time value, so a cleanup never sees a
 * file that is already gone.
 */
function usePreviewRegistration(
  register: ((key: string, entry: PreviewEntry) => () => void) | undefined,
  key: string,
  file: FileViewerItem | undefined,
  node: React.RefObject<HTMLElement | null>,
) {
  const fileRef = React.useRef(file);
  React.useLayoutEffect(() => {
    if (file) fileRef.current = file;
  });
  const id = file?.id;
  React.useLayoutEffect(() => {
    if (!register || id === undefined) return;
    const committed = fileRef.current!;
    return register(key, {
      id,
      file: () => (fileRef.current?.id === id ? fileRef.current : committed),
      node: () => node.current,
    });
  }, [register, key, id, node]);
}

/**
 * `useAttachmentPreviewItem` — joins one file to the nearest `AttachmentPreview`, so a part that
 * is not an `Attachment` tile (a `FilePreview` card, a `MediaGroup` picture, a `VideoPlayer` or
 * `AudioPlayer` the host wraps) pages through the same viewer. Put `ref` on the part's root (it
 * sets the reading order) and call `open()` to open the viewer at it. `scoped` is `false` when
 * no scope encloses it: wrap the part in an `AttachmentPreview` of its own, or open it your way.
 * `loadPreview` is the scope's, for a part that reads Office previews.
 *
 * @example
 * const { ref, open } = useAttachmentPreviewItem(file);
 * <div ref={ref}><VideoPlayer src={file.src} /><Button onClick={open}>Open</Button></div>
 */
function useAttachmentPreviewItem<E extends HTMLElement = HTMLElement>(
  file: FileViewerItem | null | undefined,
): {
  ref: React.RefObject<E | null>;
  open: () => void;
  scoped: boolean;
  loadPreview: FileViewerProps["loadPreview"];
} {
  const scope = React.useContext(AttachmentPreviewContext);
  const node = React.useRef<E | null>(null);
  const key = React.useId();
  usePreviewRegistration(
    scope?.enabled ? scope.register : undefined,
    key,
    file ?? undefined,
    node,
  );
  const scopeOpen = scope?.open;
  const open = React.useCallback(() => scopeOpen?.(key), [scopeOpen, key]);
  return {
    ref: node,
    open,
    scoped: Boolean(scope?.enabled),
    loadPreview: scope?.loadPreview,
  };
}

const attachmentVariants = cva(
  // FOC-1 / FOC-6: upstream carries `focus-within:ring-1 focus-within:ring-ring/50` here — the
  // card wearing a ring on behalf of the invisible `AttachmentTrigger` inside it, which upstream
  // silences with `outline-none`. This system has one focus affordance and it belongs on the
  // control that has focus, so the ring is gone and the trigger paints `base.css`'s outline.
  "group/attachment relative flex w-fit max-w-full min-w-0 shrink-0 flex-wrap rounded-card border bg-card text-card-foreground transition-colors has-[>a,>button]:state-layer data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed",
  {
    variants: {
      size: {
        default:
          "gap-2 text-sm has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2",
        sm: "gap-2.5 text-xs has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5",
        xs: "gap-1.5 rounded-item text-xs has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1",
        lg: "gap-2.5 text-sm has-data-[slot=attachment-content]:px-3 has-data-[slot=attachment-content]:py-2.5 has-data-[slot=attachment-media]:p-2",
      },
      orientation: {
        horizontal: "min-w-40 items-center",
        vertical: "w-24 flex-col has-data-[slot=attachment-content]:w-30",
      },
    },
    compoundVariants: [
      {
        size: "lg",
        orientation: "vertical",
        className: "w-40 has-data-[slot=attachment-content]:w-40",
      },
    ],
  },
);

type AttachmentProps = React.ComponentProps<"div"> &
  VariantProps<typeof attachmentVariants> & {
    state?: "idle" | "uploading" | "processing" | "error" | "done";
    muted?: boolean;
    /**
     * The file this tile stands for. With it, the whole tile is one button ("Open {name}") that
     * opens the `FileViewer` — an image to zoom, a PDF to read, a download card for anything
     * else — paging through every tile in the same `AttachmentGroup` or `AttachmentPreview`.
     * @default undefined
     */
    file?: FileViewerItem;
    /**
     * Open the viewer when the tile is clicked, or Enter or Space is pressed on it. `false` keeps
     * the tile a plain card (its actions still work).
     * @default true
     */
    preview?: boolean;
    /**
     * Called instead of the built-in viewer when the tile is opened — for a host that shows the
     * file its own way. Needs `file`, which names the tile's open button.
     * @default undefined
     */
    onOpen?: (file: FileViewerItem) => void;
    /**
     * The open button's name, when the file's name alone doesn't say all it opens: the last photo
     * tile that reads "+2" is "Open Clubhouse photo 3, and 2 more photos". Needs `file`.
     * @default `Open ${file.name}`
     */
    label?: string;
  };

function Attachment(props: AttachmentProps) {
  const scope = React.useContext(AttachmentPreviewContext);
  // A tile with a file and no scope around it is its own one-file scope.
  return props.file !== undefined &&
    props.preview !== false &&
    !props.onOpen &&
    scope === null ? (
    <AttachmentPreview>
      <AttachmentTile {...props} />
    </AttachmentPreview>
  ) : (
    <AttachmentTile {...props} />
  );
}

function AttachmentTile({
  className,
  state = "done",
  size = "default",
  orientation = "horizontal",
  muted = false,
  file,
  preview = true,
  onOpen,
  label,
  ref,
  children,
  ...props
}: AttachmentProps) {
  const scope = React.useContext(AttachmentPreviewContext);
  const cards = React.useContext(AttachmentCardsContext);
  const node = React.useRef<HTMLDivElement | null>(null);
  const setRef = React.useMemo(() => mergeRefs(node, ref), [ref]);
  const key = React.useId();
  const opens =
    file !== undefined && preview && (onOpen !== undefined || scope?.enabled);
  usePreviewRegistration(
    preview && scope?.enabled ? scope.register : undefined,
    key,
    file,
    node,
  );
  const tileContext = React.useMemo(
    () => ({ orientation: orientation ?? "horizontal" }),
    [orientation],
  );

  const tile = (
    <div
      ref={setRef}
      data-slot="attachment"
      data-surface={cards ? "" : undefined}
      data-state={state}
      data-size={size}
      data-orientation={orientation}
      data-muted={muted || undefined}
      className={cn(
        attachmentVariants({ size, orientation }),
        tileGroupClass,
        // The same surface as `MediaCard`: radius, border, background, hover and `p-2 pe-3` padding.
        cards &&
          cn(
            RECORD_CARD_SURFACE_CLASS,
            "has-data-[slot=attachment-media]:pe-3",
          ),
        "data-muted:[&_[data-slot=attachment-media]]:opacity-50",
        className,
      )}
      {...props}
    >
      <AttachmentTileContext.Provider value={tileContext}>
        {opens && file ? (
          <AttachmentTrigger
            aria-label={label ?? `Open ${file.name}`}
            onClick={() => (onOpen ? onOpen(file) : scope?.open(key))}
          />
        ) : null}
        {children}
      </AttachmentTileContext.Provider>
    </div>
  );
  return tile;
}

const attachmentMediaVariants = cva(
  "relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-tile bg-muted group-data-[orientation=vertical]/attachment:rounded-block text-foreground group-data-[orientation=vertical]/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[size=lg]/attachment:group-data-[orientation=horizontal]/attachment:w-12 group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6! [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        icon: "",
        image:
          "opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 [&_[data-slot=image]]:size-full [&_img]:aspect-square [&_img]:w-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "icon",
    },
  },
);

function AttachmentMedia({
  className,
  variant = "icon",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof attachmentMediaVariants>) {
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      className={cn(attachmentMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

function AttachmentContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-content"
      className={cn(
        "max-w-full min-w-0 flex-1 leading-tight group-data-[orientation=vertical]/attachment:px-1",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentTitle({
  className,
  children,
  title,
  ...props
}: React.ComponentProps<"span">) {
  // A file name truncates in its middle: the extension stays ("portrait-ada….png").
  const parts =
    typeof children === "string"
      ? /^(.+?)(\.[A-Za-z0-9]{1,8})$/.exec(children)
      : null;
  return (
    <span
      // A long name truncates; the whole of it is still one hover away.
      title={title ?? (typeof children === "string" ? children : undefined)}
      data-slot="attachment-title"
      className={cn(
        "max-w-full min-w-0 font-medium group-data-[state=processing]/attachment:shimmer-live group-data-[state=uploading]/attachment:shimmer-live",
        parts ? "flex" : "block truncate",
        className,
      )}
      {...props}
    >
      {parts ? (
        <>
          <span className="min-w-0 truncate">{parts[1]}</span>
          <span className="shrink-0">{parts[2]}</span>
        </>
      ) : (
        children
      )}
    </span>
  );
}

function AttachmentDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="attachment-description"
      className={cn(
        // A11Y-13: upstream inks the error line with `text-destructive/80` — the status FILL,
        // alpha-composited. Rasterised on `card` in this repository's tokens it measures 4.113:1
        // at 12px (axe agrees: 4.11), a live WCAG 1.4.3 failure and squarely inside the
        // 3.98–4.35 band `--destructive-text` exists for. Same pair, same rule, as Alert, Badge,
        // Toast and the soft Button: a tinted status surface reads through the family's `-text`
        // ink, never through its fill.
        "mt-0.5 block min-w-0 truncate text-xs text-muted-foreground tabular-nums group-data-[state=error]/attachment:text-destructive-text",
        "max-w-full",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentProgress({
  value,
  max = 100,
  className,
  "aria-label": ariaLabel = "Upload progress",
  ...props
}: Omit<
  ProgressPrimitive.Root.Props,
  "value" | "max" | "children" | "getAriaValueText"
> & {
  value: number | null;
  max?: number;
}) {
  return (
    <ProgressPrimitive.Root
      data-slot="attachment-progress"
      value={value}
      max={max}
      aria-label={ariaLabel}
      getAriaValueText={
        value === null || !Number.isFinite(value)
          ? undefined
          : // Base UI hands over the raw value; the spoken percent is clamped like the bar.
            (_formatted, current) =>
              `${Math.round((Math.min(Math.max(current ?? 0, 0), max) / max) * 100)}%`
      }
      className={cn(
        "w-full basis-full group-data-[orientation=vertical]/attachment:px-1",
        className,
      )}
      {...props}
    >
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  );
}

function AttachmentActions({
  className,
  side = "end",
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * A vertical tile's overlay slot: `end` is the top-right corner (remove, a ⋯ menu, download —
   * two icon actions at most), `start` the top-left (a drag handle). Both show on hover or focus
   * within the tile and always on a touch screen. A horizontal chip keeps its actions inline.
   * @default "end"
   */
  side?: "start" | "end";
}) {
  const { orientation } = React.useContext(AttachmentTileContext);
  return (
    <div
      data-slot="attachment-actions"
      data-side={side}
      className={cn(
        orientation === "vertical"
          ? tileCornerClasses[side]
          : "relative z-20 flex shrink-0 items-center",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentAction({
  className,
  variant,
  size = "icon-xs",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation } = React.useContext(AttachmentTileContext);
  return (
    <Button
      data-slot="attachment-action"
      variant={variant ?? "ghost"}
      size={size}
      // Over a tile's image the button wears the scrim, white on a blurred dark wash.
      className={cn(
        orientation === "vertical" && !variant && tileOverlayButtonClasses,
        className,
      )}
      {...props}
    />
  );
}

function AttachmentTrigger({
  className,
  render,
  type,
  ...props
}: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        type: render ? type : (type ?? "button"),
        // FOC-1: upstream writes `outline-none` here, which is what made the card's
        // `focus-within` ring necessary. The trigger is the control, so the trigger takes the
        // one outline; `rounded-[inherit]` makes that outline follow the card's own corner
        // instead of cutting a rectangle across it.
        className: cn("absolute inset-0 z-10 rounded-[inherit]", className),
      },
      props,
    ),
    render,
    state: {
      slot: "attachment-trigger",
    },
  });
}

function AttachmentGroup({
  className,
  layout = "scroll",
  columns,
  preview,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * `scroll` — one row that scrolls sideways; `grid` — listing-size tiles, up to three per row
   * with 16:9 media; `tiles` — square tiles, `columns` per row at most (four by default), fewer
   * as the container narrows: three on a tablet, two on a phone; `list` — dense full-width rows
   * (a 32px icon or thumbnail, the name, a description line, trailing actions) for a folder's
   * files or an upload queue. In a row, put `AttachmentProgress` inside `AttachmentContent`, under
   * the title; `cards` — the same rows in a responsive grid (three columns on a wide container,
   * two on a tablet, one on a phone) with a 48px thumbnail, for a record's files.
   * @default "scroll"
   */
  layout?: "scroll" | "grid" | "tiles" | "list" | "cards";
  /**
   * The most tiles a row shows. `tiles`: the grid's column count on a wide container (default
   * 4). `scroll`: sizes each tile so this many fit the row and the rest scroll (without it, tiles
   * keep their own width). Never below 8.5rem a tile, so a phone shows two.
   * @default undefined
   */
  columns?: 2 | 3 | 4 | 5 | 6;
  /**
   * Whether tiles given a `file` open the `FileViewer` — one viewer paging through this group's
   * tiles, or through the enclosing `AttachmentPreview`'s. `false` keeps them plain cards.
   * @default true
   */
  preview?: boolean;
}) {
  const outer = React.useContext(AttachmentPreviewContext);
  const count =
    layout === "list" || layout === "cards"
      ? undefined
      : (columns ?? (layout === "tiles" ? 4 : undefined));
  const group = (
    <AttachmentCardsContext.Provider value={layout === "cards"}>
      <div
        data-slot="attachment-group"
        data-layout={layout}
        data-columns={count}
        className={cn(
          count ? tileColumnClasses[count] : undefined,
          layout === "list"
            ? "flex min-w-0 flex-col gap-0.5 py-1 *:data-[slot=attachment]:w-full *:data-[slot=attachment]:min-w-0 *:data-[slot=attachment]:flex-nowrap *:data-[slot=attachment]:rounded-item *:data-[slot=attachment]:not-data-[state=error]:border-transparent *:data-[slot=attachment]:bg-transparent **:data-[slot=attachment-media]:w-8 [&_[data-slot=attachment-content]_[data-slot=attachment-progress]]:mt-1.5"
            : layout === "cards"
              ? "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,max(--spacing(64),calc((100%_-_var(--spacing)*4)/3))),1fr))] gap-2 py-1 *:data-[slot=attachment]:w-full *:data-[slot=attachment]:min-w-0 *:data-[slot=attachment]:flex-nowrap **:data-[slot=attachment-media]:w-12 [&_[data-slot=attachment-content]_[data-slot=attachment-progress]]:mt-1.5"
              : layout === "grid"
                ? "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,max(--spacing(72),calc((100%_-_var(--spacing)*6)/3))),1fr))] gap-3 py-1 *:data-[slot=attachment]:w-full *:data-[slot=attachment]:min-w-0 *:data-[slot=attachment]:data-[orientation=vertical]:flex-nowrap **:data-[slot=attachment-media]:aspect-video [&_[data-slot=attachment-media]_img]:aspect-video"
                : layout === "tiles"
                  ? cn(
                      tileGridClasses,
                      "min-w-0 py-1 *:data-[slot=attachment]:w-full *:data-[slot=attachment]:min-w-0 *:data-[slot=attachment]:data-[orientation=vertical]:flex-nowrap",
                    )
                  : cn(
                      "relative flex min-w-0 scroll-fade-x snap-x snap-mandatory scroll-px-1 scrollbar-none gap-3 overflow-x-auto overscroll-x-contain py-1 *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start",
                      // Sized to the row: `columns` tiles fit, the rest scroll.
                      count && tileScrollRowClasses,
                    ),
          className,
        )}
        {...props}
      />
    </AttachmentCardsContext.Provider>
  );
  // The group is a preview scope of its own unless one encloses it; `preview={false}` switches it off.
  if (preview === false)
    return <AttachmentPreview disabled>{group}</AttachmentPreview>;
  // An enclosing scope decides, unless `preview` is set here explicitly.
  if (outer && (preview === undefined || outer.enabled)) return group;
  return <AttachmentPreview>{group}</AttachmentPreview>;
}

/** The name bar's widths, cycled, so a column of placeholders never reads as one block. */
const SKELETON_NAME_WIDTHS = ["w-40", "w-28", "w-36", "w-24"];

/**
 * `AttachmentSkeletons` — placeholder rows the shape of a list of files while it loads: a 32px
 * thumbnail, the name and the size line, 8px apart. Hidden from assistive technology (name the
 * loading region around it).
 *
 * @example
 * <div role="status" aria-label="Loading files"><AttachmentSkeletons count={3} /></div>
 */
function AttachmentSkeletons({ count = 3 }: { count?: number }) {
  return (
    <div
      aria-hidden
      data-slot="attachment-skeletons"
      className="flex flex-col gap-2"
    >
      {Array.from({ length: Math.max(0, count) }, (_, index) => (
        <div key={index} className="flex items-center gap-3 p-1">
          <Skeleton className="size-8 shrink-0 rounded-tile" />
          <div className="flex flex-col gap-1.5">
            <Skeleton
              className={cn(
                "h-3.5",
                SKELETON_NAME_WIDTHS[index % SKELETON_NAME_WIDTHS.length],
              )}
            />
            <Skeleton className="h-3 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}

export {
  AttachmentSkeletons,
  Attachment,
  AttachmentGroup,
  AttachmentPreview,
  type AttachmentPreviewOpenChangeDetails,
  useAttachmentPreviewItem,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentProgress,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
};
