// @vegastack file-viewer@0.231.5 sha256-eQuXVERgl1n8CNDcC5oDmkGA/Zr59GOEPh5iq0091VQ=

"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@vegastack/design";
import { MinusIcon, PlusIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/* ---
What `FileViewer`'s stages share: the place in the viewer's header where a stage puts its own
controls (Find, Wrap, Copy, Present), the floating bar over a stage's bottom edge, and zoom.
--- */

/**
 * Whether the server refused a read for good: a 4xx, but not one that only means "not now" (408,
 * 425, 429).
 *
 * @example
 * isRefusal(new Error("HTTP 403")); // true
 */
export function isRefusal(error: unknown): boolean {
  return /^HTTP 4(?!08|25|29)/.test((error as Error | null)?.message ?? "");
}

/** Where in the viewer's header a stage's own controls go; null until it is there. */
export const FileViewerStageSlots = React.createContext<{
  /** Before Full screen and Download: Find, Wrap, Copy. */
  tools: HTMLElement | null;
  /** The far end: the one main button, Present. */
  main: HTMLElement | null;
}>({ tools: null, main: null });

/**
 * A stage's own controls, shown in the viewer's header.
 *
 * @example
 * <StageActions><StageAction label="Copy" onClick={copy}><CopyIcon /></StageAction></StageActions>
 */
export function StageActions({
  at = "tools",
  children,
}: {
  /**
   * Beside the viewer's own controls, or after them as the one main button.
   * @default "tools"
   */
  at?: "tools" | "main";
  children: React.ReactNode;
}) {
  const slot = React.useContext(FileViewerStageSlots)[at];
  return slot
    ? createPortal(
        // React events bubble through a portal: a press here is not a swipe on the stage.
        <div
          className="contents"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {children}
        </div>,
        slot,
      )
    : null;
}

/**
 * One icon button of a stage's own, in the header.
 *
 * @example
 * <StageAction label="Wrap lines" pressed={wrap} onClick={toggle}><WrapTextIcon /></StageAction>
 */
export function StageAction({
  label,
  pressed,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "aria-label" | "aria-pressed"> & {
  label: string;
  /** Marks a control that stays on. */
  pressed?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      {...props}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        "text-foreground pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
    />
  );
}

/**
 * The header's Find button, for a stage whose words can be found.
 *
 * @example
 * <FindAction find={find} />
 */
export function FindAction({
  find,
}: {
  find: { open: boolean; show: () => void; close: () => void };
}) {
  return (
    <StageAction
      label="Find"
      pressed={find.open}
      onClick={find.open ? find.close : find.show}
    >
      <SearchIcon />
    </StageAction>
  );
}

/**
 * The floating bar of a stage's own controls, over its bottom edge.
 *
 * @example
 * <StageToolbar><StageZoom zoom={zoom} onStep={step} steps={ZOOM_STEPS} /></StageToolbar>
 */
export function StageToolbar({
  align = "center",
  className,
  ...props
}: React.ComponentPropsWithRef<"div"> & {
  /**
   * Where along the edge it sits.
   * @default "center"
   */
  align?: "center" | "end";
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] z-10 flex px-4",
        align === "center" ? "justify-center" : "justify-end",
      )}
    >
      <div
        {...props}
        className={cn(
          "pointer-events-auto flex items-center gap-1 rounded-capsule border border-popover-border surface-popup bg-popover/90 corner-scope p-1 text-popover-foreground shadow-md backdrop-blur-sm",
          className,
        )}
      />
    </div>
  );
}

/**
 * "3 / 12": where the reader is, in a stage's floating bar.
 *
 * @example
 * <StageCount at={3} of={12} label="Page" />
 */
export function StageCount({
  at,
  of,
  label,
}: {
  /** From 1. */
  at: number;
  of: number;
  /** What is counted, for a screen reader: "Page", "Slide". */
  label: string;
}) {
  return (
    <span
      data-slot="file-viewer-count-at"
      className="px-2 text-small whitespace-nowrap tabular-nums"
    >
      <span className="sr-only" aria-live="polite">
        {`${label} ${at} of ${of}`}
      </span>
      <span aria-hidden>{`${at} / ${of}`}</span>
    </span>
  );
}

/**
 * A hairline between groups in a stage's bar.
 *
 * @example
 * <StageDivider />
 */
export function StageDivider() {
  return <span aria-hidden className="mx-1 h-4 w-px bg-border" />;
}

type ZoomOp = "in" | "out" | "reset";

/**
 * A stage's zoom, 1 being its fitted size, stepped by its buttons and by the viewer's +/−/0 keys.
 *
 * @example
 * const { zoom, step } = useStageZoom(zoomRef, [0.5, 1, 2]);
 */
export function useStageZoom(
  zoomRef: React.RefObject<((op: ZoomOp) => void) | null>,
  steps: readonly number[],
) {
  const [zoom, setZoom] = React.useState(1);
  const step = React.useCallback(
    (op: ZoomOp) =>
      setZoom((z) => {
        if (op === "reset") return 1;
        if (op === "in") return steps.find((s) => s > z + 0.001) ?? z;
        return [...steps].reverse().find((s) => s < z - 0.001) ?? z;
      }),
    [steps],
  );
  React.useEffect(() => {
    zoomRef.current = step;
    return () => {
      zoomRef.current = null;
    };
  }, [zoomRef, step]);
  return { zoom, step };
}

/**
 * Zoom out, the zoom itself (press it to go back to 100%) and zoom in.
 *
 * @example
 * <StageZoom zoom={zoom} onStep={step} steps={ZOOM_STEPS} />
 */
export function StageZoom({
  zoom,
  onStep,
  steps,
}: {
  zoom: number;
  onStep: (op: ZoomOp) => void;
  steps: readonly number[];
}) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Zoom out"
        disabled={zoom <= steps[0]!}
        onClick={() => onStep("out")}
        className="pointer-coarse:size-11"
      >
        <MinusIcon />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Zoom ${Math.round(zoom * 100)}%, back to 100%`}
        onClick={() => onStep("reset")}
        className="min-w-12 px-1 text-small font-normal tabular-nums pointer-coarse:h-11"
      >
        {Math.round(zoom * 100)}%
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Zoom in"
        disabled={zoom >= steps[steps.length - 1]!}
        onClick={() => onStep("in")}
        className="pointer-coarse:size-11"
      >
        <PlusIcon />
      </Button>
    </>
  );
}

/** The lines of a page as `PaperSketch` draws them, in order; null is a paragraph's gap. */
const SKETCH_LINES = [
  "w-full",
  "w-full",
  "w-11/12",
  "w-2/3",
  null,
  "w-full",
  "w-full",
  "w-5/6",
  "w-full",
  "w-1/2",
] as const;

/**
 * The lines of a page breathing on its paper, while the page's picture is drawn (or, in the
 * stage's page-shaped frame, while the file opens). Fills the paper it sits in and sizes itself
 * from its width; the paper is white in both themes, so the lines are its own ink, not the theme's.
 *
 * @example
 * <div className="relative aspect-[210/297] bg-white"><PaperSketch /></div>
 */
export function PaperSketch() {
  return (
    <div
      aria-hidden
      data-slot="file-viewer-paper-sketch"
      className="@container absolute inset-0 overflow-hidden [--skeleton:rgb(0_0_0/0.07)]"
    >
      <div className="flex flex-col gap-[2.4cqw] p-[11cqw]">
        <Skeleton className="mb-[2.4cqw] h-[3.6cqw] w-1/2" />
        {SKETCH_LINES.map((width, i) =>
          width ? (
            <Skeleton key={i} className={cn("h-[1.8cqw]", width)} />
          ) : (
            <span key={i} className="h-[1.8cqw]" />
          ),
        )}
      </div>
    </div>
  );
}
