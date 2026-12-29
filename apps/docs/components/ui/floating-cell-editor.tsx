// @vegastack floating-cell-editor@0.223.0 sha256-i6IzwisE4ZO6WR2kDji7h5BWzdD12mkoTH6N6WWKM64=

"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent } from "@/components/ui/popover";

/* ---
`FloatingCellEditor` is a grid cell's editor as its own floating surface, spawned at the cell: the
cell keeps drawing its resting face and the editor opens over it, so editing never moves a row or a
column. While it is open the page is locked — a full-window layer takes every press and wheel, so
the first click anywhere only closes the editor and nothing scrolls under it.

Deliberately NOT done here:
- No editing. The children are the editor (a `FieldCellEditor`, a picker, a file dialog); they
  commit and cancel themselves. This only places them and holds the page still.
- No scroll following. The page cannot scroll while the editor is open; a window resize (a
  browser zoom) re-places it.
--- */

/**
 * How wide the floating editor is. `cell` and `picker` (a choice, a date, whose list or calendar
 * hangs under it) keep the cell's own width; `text` starts at the cell's (184px at least), grows
 * with its words up to 320px, then wraps and grows down; `people` holds names and their list (280px
 * at least); `wide` a long text, a date-time or a file list (320px at least).
 */
export type FloatingCellEditorSize =
  "cell" | "text" | "people" | "wide" | "picker";

const MIN_WIDTH: Record<FloatingCellEditorSize, number> = {
  cell: 0,
  text: 184,
  people: 280,
  wide: 320,
  picker: 0,
};

/** From this width on, an editor keeps to the room beside its cell instead of moving over. */
const ROOM_PX = 160;
/** The current cell's line, both sides. */
const FRAME_PX = 2;
/** How far inside the cell the line runs, as at rest. */
const INSET_PX = 1;
/** How long after it opens a press on the lock is taken for the end of a double-click. */
const SETTLE_MS = 350;

/**
 * The size a `FieldType` ("text", "datetime", "person"…) edits at: text-like types and
 * pickers keep to the cell, people get room for their list, long text, a date-time and files are
 * wide, anything else is the cell's width.
 */
export function floatingCellEditorSize(type: string): FloatingCellEditorSize {
  switch (type) {
    case "text":
    case "url":
    case "email":
    case "phone":
      return "text";
    case "person":
      return "people";
    case "long_text":
    case "datetime":
    case "file":
      return "wide";
    case "date":
    case "single_choice":
    case "multi_choice":
    case "link":
    case "address":
      return "picker";
    default:
      return "cell";
  }
}

type Anchor = {
  left: number;
  top: number;
  /** Inside the cell's lines, where its selection line runs. */
  width: number;
  height: number;
  /** From one row's line to the next. */
  row: number;
  /** From the cell's start to the window's far edge. */
  room: number;
  /** The widest an editor may be: the window, less its margins. */
  most: number;
  /** How far the cell itself stands from the window's sides. */
  beside: { left: number; right: number };
  /** The part of the page in sight: less above a phone's keyboard or while it is zoomed in. */
  sight: { top: number; bottom: number };
  /** The cell's own weight (a page's names are medium): typed text keeps it. */
  weight: string;
  /** What the cell stands further in than others (the first one of a grid in a page). */
  inset: string | undefined;
};

/**
 * The full-window layer behind an open editor (or a grid header's menu): it takes the click that
 * closes it, and the wheel, so nothing scrolls under the surface it holds still. A pinch is left
 * alone — a trackpad's arrives as a wheel with the ctrl key, a screen's as two touches — and so is
 * a one-finger drag while the page is zoomed in, so the zoom (and moving about in it) always works
 * while the page itself stays still. Render it only while the surface is open.
 *
 * @example
 * {open ? <CellLock onDismiss={() => setOpen(false)} /> : null}
 */
export function CellLock({ onDismiss }: { onDismiss?: () => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  // The click that opened the editor may be the first half of a double-click: its second press
  // lands here, and must neither take focus off the editor nor close it.
  const since = React.useRef(0);
  React.useEffect(() => {
    since.current = performance.now();
    const node = ref.current;
    if (!node) return;
    const holdWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) event.preventDefault();
    };
    const holdTouch = (event: TouchEvent) => {
      if (event.touches.length > 1 || (window.visualViewport?.scale ?? 1) > 1)
        return;
      event.preventDefault();
    };
    node.addEventListener("wheel", holdWheel, { passive: false });
    node.addEventListener("touchmove", holdTouch, { passive: false });
    return () => {
      node.removeEventListener("wheel", holdWheel);
      node.removeEventListener("touchmove", holdTouch);
    };
  }, []);
  const themeScope = useInternalThemeScope();
  const settling = () => performance.now() - since.current < SETTLE_MS;
  const own = (event: React.SyntheticEvent) => event.stopPropagation();
  return createPortal(
    <div
      ref={ref}
      aria-hidden
      data-slot="floating-cell-editor-lock"
      className={cn("fixed inset-0 z-40", themeScope)}
      onPointerDown={(event) => {
        event.stopPropagation();
        if (!settling()) onDismiss?.();
      }}
      onMouseDown={(event) => {
        event.stopPropagation();
        // Focus stays in the editor: leaving it is what saves a typed draft.
        if (settling()) event.preventDefault();
      }}
      onClick={own}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
    />,
    document.body,
  );
}

const CellClearContext = React.createContext<React.RefObject<boolean> | null>(
  null,
);

/**
 * The × of the floating editor around this control: `null` when it shows none, else whether it was
 * pressed. An editor that saves its draft on the way out saves nothing then: the cell is empty.
 */
export function useCellClear(): React.RefObject<boolean> | null {
  return React.useContext(CellClearContext);
}

/**
 * Strips the box a control draws around itself (an input, a number field, a combobox): the cell
 * editor's host is that box. The text stands exactly where the resting cell has it (the display's
 * 10px, less the host's line), so opening the editor moves nothing. `FieldCellEditor` wears it in a
 * cell; a grid's own editor gets it with `FloatingCellEditor`'s `bare`.
 */
export const cellBareClassName =
  "[&_[data-slot=input]]:px-2 [&_[data-slot$=picker-trigger]]:ps-1.75 [&_[data-slot$=picker-trigger]>svg]:hidden " +
  "[&_[data-slot=input]]:border-0 [&_[data-slot=input]]:bg-transparent [&_[data-slot=input]]:shadow-none dark:[&_[data-slot=input]]:bg-transparent " +
  "[&_[data-slot=input-group]]:border-0 [&_[data-slot=input-group]]:bg-transparent [&_[data-slot=input-group]]:shadow-none dark:[&_[data-slot=input-group]]:bg-transparent " +
  "[&_[data-slot=input]]:aria-invalid:text-destructive [&_[data-slot=input-group-control]]:aria-invalid:text-destructive " +
  "[&_[data-slot=input-group-addon]:has([data-slot^=number-field-])]:hidden";

/** `bare`'s own share: a combobox's words start where the cell's do, on the cell's line. */
const BARE =
  "[&_[data-slot=input-group-control]]:ps-2 [&>[data-slot=input-group]]:h-(--editor-line)";

/** The editor's frame, for a list that joins it (`useCellEditorList`). */
interface CellEditorFrame {
  frame: HTMLElement | null;
  join: (side: "top" | "bottom" | null) => void;
}
const CellEditorFrameContext = React.createContext<CellEditorFrame | null>(
  null,
);

/** A list joined to the editor: its own edge at the join gives way to the editor's line. */
const JOINED_LIST =
  "w-(--anchor-width) min-w-(--anchor-width) border-muted-foreground data-[side=bottom]:rounded-t-none data-[side=bottom]:border-t-0 data-[side=top]:rounded-b-none data-[side=top]:border-b-0 data-open:zoom-in-100 data-closed:zoom-out-100";

/** What `useCellEditorList` puts on a list: its anchor, side and frame. */
export interface CellEditorListProps {
  /**
   * The list's popup, to learn the side it really stands on.
   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
  /**
   * The editor's frame: the list hangs from it.
   * @default undefined
   */
  anchor?: Element | null;
  /**
   * The side asked for; near the window's edge the list may stand on the other.
   * @default undefined
   */
  side?: "top" | "bottom";
  /**
   * Over the editor's own line, so the list's sides go on from the editor's.
   * @default undefined
   */
  sideOffset?: number;
  /**
   * The joined list's frame: no line and no corners where it meets the editor.
   * @default undefined
   */
  className?: string;
}

/**
 * A list a cell's editor opens (a `ComboboxContent` under a `ComboboxInput`), joined to the
 * `FloatingCellEditor` around it as one frame: the list hangs from the editor's edge, as wide as
 * the editor, the search line and the list parted by one hairline. Spread the result on the
 * list; outside a floating editor it is empty and the list stays as it is.
 *
 * @example
 * const list = useCellEditorList(open, "bottom");
 * <ComboboxContent {...list}>…</ComboboxContent>
 */
export function useCellEditorList(
  open: boolean,
  side: "top" | "bottom" = "bottom",
): CellEditorListProps {
  const editor = React.useContext(CellEditorFrameContext);
  const join = editor?.join;
  const [list, setList] = React.useState<HTMLElement | null>(null);
  // The side the list really stands on (it flips near the window's edge), not the one asked for.
  React.useLayoutEffect(() => {
    if (!join) return;
    if (!open || !list) {
      join(null);
      return;
    }
    const read = () => {
      const placed = list.getAttribute("data-side");
      join(placed === "top" || placed === "bottom" ? placed : null);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(list, {
      attributes: true,
      attributeFilter: ["data-side"],
    });
    return () => {
      observer.disconnect();
      join(null);
    };
  }, [join, open, list]);
  if (!editor?.frame) return {};
  return {
    ref: setList,
    anchor: editor.frame,
    side,
    // Over the editor's own line: the list's sides go on from the editor's.
    sideOffset: 0,
    className: JOINED_LIST,
  };
}

/** Props accepted by `FloatingCellEditor`. */
export interface FloatingCellEditorProps {
  /** The cell as it rests: it keeps drawing while its editor floats over it. */
  face: React.ReactNode;
  /** The editor. It commits and cancels itself. */
  children: React.ReactNode;
  /**
   * How wide the editor is at least (`floatingCellEditorSize` maps a field type to one).
   * @default "cell"
   */
  size?: FloatingCellEditorSize;
  /**
   * The press on the lock that closes an editor which has no commit of its own on leaving — a
   * picker that saves when something is chosen, a file dialog. Leave it unset for an editor that
   * saves a draft when focus leaves it: the press blurs it, and that saves.
   * @default undefined
   */
  onDismiss?: () => void;
  /**
   * Empty the cell and close: shows a × at the editor's end (44px on touch). Leave it unset while
   * the cell is empty or may not be cleared.
   * @default undefined
   */
  onClear?: () => void;
  /**
   * The ×'s accessible name.
   * @default "Clear"
   */
  clearLabel?: string;
  /**
   * The side the × stands on: `start` for a value at the cell's end (a number), which then keeps
   * its place.
   * @default "end"
   */
  clearAt?: "start" | "end";
  /**
   * How tall the cell's first line stands, in pixels: what is edited starts there instead of in
   * the cell's middle. For a cell in a row that is taller than one line (`wrap` in a `DataGrid`).
   * @default undefined
   */
  firstLine?: number;
  /**
   * The control inside draws no box of its own, and its words start where the cell's do: for an
   * editor made of a `ComboboxInput` or an `Input`, which would stand as a second frame inside this
   * one. A `FieldCellEditor` does it itself.
   * @default false
   */
  bare?: boolean;
  /**
   * The editor surface's extra classes.
   * @default undefined
   */
  className?: string;
}

/**
 * `FloatingCellEditor` — a grid cell's editor floating over the cell: it takes the cell's
 * rectangle and its selection line, as wide as `size` says, with the page locked behind it. One
 * taller than the cell ends on a row's line, so no row shows through in half, and one that reaches
 * past the cell stands out by its shadow. Place it inside the cell: the
 * cell it anchors to is the nearest `data-slot="data-grid-cell"`, `td` or `role="gridcell"`
 * around it. A `DataGrid` with `editing="floating"` does this for its `custom` editors.
 *
 * @example
 * <FloatingCellEditor face={<FieldCellDisplay type="text" value={value} />} size="text">
 *   <FieldCellEditor variant="cell" type="text" label="Name" value={value} onCommit={save} onCancel={close} />
 * </FloatingCellEditor>
 */
export function FloatingCellEditor({
  face,
  children,
  size = "cell",
  onDismiss,
  onClear,
  clearLabel = "Clear",
  clearAt = "end",
  firstLine,
  bare = false,
  className,
}: FloatingCellEditorProps) {
  const host = React.useRef<HTMLSpanElement>(null);
  const cleared = React.useRef(false);
  const [anchor, setAnchor] = React.useState<Anchor | null>(null);
  const [above, setAbove] = React.useState(false);
  // A list joined to the editor (`useCellEditorList`): the side it hangs from.
  const [frame, setFrame] = React.useState<HTMLElement | null>(null);
  const [joined, setJoined] = React.useState<"top" | "bottom" | null>(null);
  const editorFrame = React.useMemo<CellEditorFrame>(
    () => ({ frame, join: setJoined }),
    [frame],
  );
  React.useLayoutEffect(() => {
    const node = host.current;
    const cell =
      node?.closest<HTMLElement>(
        '[data-slot="data-grid-cell"], td, [role="gridcell"]',
      ) ?? node?.parentElement;
    if (!cell) return;
    // A row still gliding to its place is put there: the editor is measured where the cell stays.
    for (const motion of cell.closest("tr")?.getAnimations?.() ?? [])
      motion.finish();
    const place = () => {
      const r = cell.getBoundingClientRect();
      const style = getComputedStyle(cell);
      const line = (side: string) => parseFloat(side) || 0;
      const startLine = line(style.borderLeftWidth);
      const view = window.visualViewport;
      const top = view?.offsetTop ?? 0;
      // As the popover counts it: less the page's scrollbar, or the strip kept free for one.
      const page = document.documentElement.clientWidth;
      const strip = page - document.body.clientWidth;
      const across = strip > 0 && strip <= 25 ? page - strip : page;
      setAnchor({
        left: r.left + startLine + INSET_PX,
        top: r.top + INSET_PX,
        width:
          r.width - startLine - line(style.borderRightWidth) - 2 * INSET_PX,
        height: r.height - line(style.borderBottomWidth) - 2 * INSET_PX,
        row: r.height,
        room:
          (style.direction === "rtl" ? r.right : across - r.left) -
          FLOATING.collisionPadding,
        most: across - 2 * FLOATING.collisionPadding,
        beside: { left: r.left, right: across - r.right },
        sight: { top, bottom: top + (view?.height ?? window.innerHeight) },
        weight: style.fontWeight,
        inset:
          cell.closest("[data-embedded]") && line(style.paddingInlineStart) > 0
            ? style.paddingInlineStart
            : undefined,
      });
    };
    place();
    // A browser zoom reflows the page under the open editor, a phone's keyboard or a pinch changes
    // what is in sight: it follows its cell, and chooses its side again.
    const again = () => {
      setAbove(false);
      place();
    };
    const view = window.visualViewport;
    window.addEventListener("resize", again);
    view?.addEventListener("resize", again);
    view?.addEventListener("scroll", again);
    return () => {
      window.removeEventListener("resize", again);
      view?.removeEventListener("resize", again);
      view?.removeEventListener("scroll", again);
    };
  }, []);
  // What the editor asks for, measured as it opens and as it grows.
  const [content, setContent] = React.useState({ width: 0, height: 0 });
  const measure = React.useCallback((node: HTMLDivElement) => {
    const read = () =>
      setContent((now) => {
        const { offsetWidth: width, offsetHeight: height } = node;
        return now.width === width && now.height === height
          ? now
          : { width, height };
      });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  // A place, not an element in the cell: a row that holds an open popup's trigger reads as selected.
  const at = React.useMemo(
    () =>
      anchor && {
        getBoundingClientRect: () =>
          new DOMRect(anchor.left, anchor.top, anchor.width, anchor.height),
      },
    [anchor],
  );
  // It opens where the value stands: beside the window's edge it is as wide as the room there, and
  // moves over only where that is too narrow to write in.
  const limit = !anchor
    ? 0
    : anchor.room >= ROOM_PX
      ? Math.min(Math.max(anchor.width, anchor.room), anchor.most)
      : anchor.most;
  const width = anchor
    ? Math.min(Math.max(anchor.width, MIN_WIDTH[size]), limit)
    : undefined;
  // The row's lines the editor reaches over (a pixel of its own padding never counts as one).
  const rows = anchor
    ? Math.max(1, Math.ceil((content.height + FRAME_PX) / anchor.row))
    : 1;
  const height = anchor ? anchor.height + (rows - 1) * anchor.row : 0;
  // It opens upwards where it has no room under its cell and more above, and stays there: what is
  // typed or chosen never jumps to the other side as the content gets shorter (people arriving after
  // their placeholders). Decided here, before it is placed: the positioner would only learn a new
  // height a frame after it was drawn.
  const gutter = FLOATING.collisionPadding;
  const roomAbove = anchor
    ? anchor.top + anchor.height - anchor.sight.top - gutter
    : 0;
  const roomBelow = anchor ? anchor.sight.bottom - gutter - anchor.top : 0;
  // A cell in sight whole at the window's edge keeps its editor there; one cut by it doesn't.
  const margin = (beside: number) =>
    beside < 0 ? gutter : Math.min(gutter, beside);
  if (anchor && !above && height > roomBelow && roomAbove > roomBelow)
    setAbove(true);
  const over =
    !!anchor && (rows > 1 || content.width + FRAME_PX > anchor.width + 1);
  return (
    <>
      <span
        ref={host}
        data-slot="floating-cell-editor-face"
        className="contents"
      >
        {face}
      </span>
      {anchor && at ? (
        <>
          <CellLock onDismiss={onDismiss} />
          {/* Open for as long as the editor is mounted: the editor itself decides when it is done. */}
          <Popover open>
            <PopoverContent
              ref={setFrame}
              anchor={at}
              align="start"
              side={above ? "top" : "bottom"}
              collisionAvoidance={{ side: "none", fallbackAxisSide: "none" }}
              collisionPadding={{
                top: gutter,
                bottom: gutter,
                left: margin(anchor.beside.left),
                right: margin(anchor.beside.right),
              }}
              // Upwards, the room it could take is always part of its place (the free part lets
              // presses through): getting taller or shorter moves its top edge and nothing else.
              data-held={above ? "" : undefined}
              sideOffset={-anchor.height}
              initialFocus={false}
              finalFocus={false}
              className={cn(
                // The cell itself, being typed in: its line and its place.
                // At once: faded in or out, the value would show twice.
                "group/cell-editor z-50 h-(--editor-height) gap-0 rounded-segment border border-muted-foreground bg-popover bg-none p-0 has-data-refused:border-destructive data-open:animate-none data-closed:animate-none",
                size === "text"
                  ? "w-fit max-w-(--editor-most) min-w-(--editor-width)"
                  : "w-(--editor-width)",
                above &&
                  "pointer-events-auto mt-[max(0px,calc(var(--editor-room)-var(--editor-height)))]",
                // Nothing to scroll: a finger's room around the × reaches past the line.
                height <= Math.max(roomAbove, roomBelow) && "overflow-visible",
                !over && !joined && "shadow-none",
                // A list hangs from it: one frame, as wide as the list needs, one hairline between.
                joined &&
                  "min-w-[max(--spacing(56),var(--editor-width))] shadow-md",
                joined === "bottom" && "rounded-b-none border-b-border",
                joined === "top" && "rounded-t-none border-t-border",
                className,
              )}
              style={
                {
                  "--editor-width": `${width}px`,
                  "--editor-most": `${Math.max(width ?? 0, Math.min(320, limit))}px`,
                  "--editor-cell": `${anchor.height - FRAME_PX}px`,
                  "--editor-line":
                    firstLine === undefined
                      ? "var(--editor-cell)"
                      : `${firstLine - 2 * INSET_PX - FRAME_PX}px`,
                  "--editor-height": `${height}px`,
                  "--editor-room": `${roomAbove}px`,
                  fontWeight:
                    size === "cell" || size === "text"
                      ? anchor.weight
                      : undefined,
                } as React.CSSProperties
              }
            >
              {onClear ? (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  tabIndex={-1}
                  aria-label={clearLabel}
                  data-slot="floating-cell-editor-clear"
                  // The editor keeps the focus: leaving it would save what is typed first.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    cleared.current = true;
                    onClear();
                  }}
                  className={cn(
                    "absolute top-[calc((var(--editor-line)-1.5rem)/2)] z-1 text-muted-foreground pointer-coarse:before:absolute pointer-coarse:before:-inset-x-[11px] pointer-coarse:before:-top-3.5 pointer-coarse:before:-bottom-2 pointer-coarse:before:content-['']",
                    clearAt === "start" ? "start-1" : "end-1",
                  )}
                >
                  <X />
                </Button>
              ) : null}
              <div
                ref={measure}
                // What opens from a picker in here ends where the cell does, past the × at its end.
                data-clear-end={onClear && clearAt === "end" ? "" : undefined}
                // Opened upwards, what the box is taller by is above it: the last line stays on the cell.
                className={cn(
                  "flex min-h-(--editor-cell) min-w-0 shrink-0 flex-col group-data-[side=top]/cell-editor:mt-auto",
                  bare && cn(cellBareClassName, BARE),
                  // A picker's trigger is as high as the cell, so what it opens stands as far from the
                  // cell for a date, a choice and an address alike, whatever the row's height.
                  "[&_button[aria-haspopup]]:min-h-(--editor-line)",
                  firstLine !== undefined &&
                    "*:min-h-(--editor-line) *:flex-none",
                  // As much as the resting cell leaves beside its value.
                  onClear && (clearAt === "start" ? "ps-5.5" : "pe-5.5"),
                )}
                style={{ paddingInlineStart: anchor.inset }}
              >
                <CellEditorFrameContext value={editorFrame}>
                  <CellClearContext value={onClear ? cleared : null}>
                    {children}
                  </CellClearContext>
                </CellEditorFrameContext>
              </div>
            </PopoverContent>
          </Popover>
        </>
      ) : null}
    </>
  );
}
