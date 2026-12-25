// @vegastack breadcrumb-cascade@0.205.10 sha256-nHEr+bfPi7AVZD4M9gsP3lH6iD5/CHDuwHT/tJSyGDo=

"use client";

import * as React from "react";
import { AppLink } from "@/components/ui/link-provider";
import { useRender } from "@base-ui/react/use-render";
import { cn, mergeRefs } from "@vegastack/design";
import { Check, ChevronDown, ChevronLeft } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button, buttonVariants } from "@/components/ui/button";
import { TruncatedText } from "@/components/ui/truncated-text";
import type { DragIntoFileEntry } from "@/components/ui/use-drag-reorder";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/* ---
`breadcrumb-cascade` adds three things to a breadcrumb trail that a file browser needs, without
touching upstream's `breadcrumb`: a segment that takes dropped rows (`BreadcrumbDropTarget`), and a
menu of a segment's siblings (`BreadcrumbSiblings`, after vegastack-pages' `BreadcrumbCascade`), and a
one-line trail that folds its middle steps into a "…" menu before it shortens the current step
(`BreadcrumbTrail`).
`breadcrumb.tsx` is upstream's file plus a patch whose every hunk names a decision marked
**ours**; new props there would need a new decision row, so both parts compose its parts instead.
--- */

/** A drop of dragged rows onto a breadcrumb segment — what `onDropInto` receives. */
export interface BreadcrumbDropMove {
  /** The dragged row ids (a `DataList` drag carries its whole selection). */
  ids: string[];
  /** The segment's `targetId`. */
  targetId: string;
}

/** Props accepted by `BreadcrumbDropTarget`. */
export interface BreadcrumbDropTargetProps extends useRender.ComponentProps<"a"> {
  /** The segment's id — the folder rows dropped here move into. */
  targetId: string;
  /** The drag scope of the list whose rows may drop here (`DataList`'s `dragScope`). */
  dragScope: string;
  /** Called for a valid drop. Return a promise for a server-gated move. */
  onDropInto: (move: BreadcrumbDropMove) => void | Promise<void>;
  /**
   * Whether the drop is allowed — rows already in this folder, or a folder dropped into its own
   * descendant. A refused segment shows `data-drop-invalid` and takes nothing.
   * @default undefined
   */
  canDropInto?: (move: BreadcrumbDropMove) => boolean;
  /**
   * Files from the computer were dropped on the segment: upload them into its folder. Without it
   * the segment takes no files (as `DataList`'s `onDropFilesOnRow`).
   * @default undefined
   */
  onDropFiles?: (targetId: string, entries: DragIntoFileEntry[]) => void;
}

// The drop target's link classes, the same on the loading link and the loaded one.
const dropTargetClasses =
  // The drop wash needs a little room around the text, so the crumb carries it always: the -mx-1
  // keeps the trail's spacing where it was.
  "-mx-1 rounded-item px-1 data-drop-invalid:bg-destructive/10 data-drop-over:bg-primary/10 data-drop-over:text-foreground";

/** The drop state the wiring reports back onto the link. */
export type BreadcrumbDropState = {
  "data-dragging"?: "";
  "data-drop-over"?: "";
  "data-drop-invalid"?: "";
};

/** Props the lazily loaded wiring takes: the drop target's and the link it wires. */
export interface BreadcrumbDropWiringProps extends Pick<
  BreadcrumbDropTargetProps,
  "targetId" | "dragScope" | "onDropInto" | "canDropInto" | "onDropFiles"
> {
  /** The link element to make a drop target. */
  node: HTMLElement | null;
  /** Receives the drop state each time it changes. */
  onState: (state: BreadcrumbDropState) => void;
}

// The drag half is its own chunk (`useDragInto`), loaded the first time a drop target mounts. It
// renders nothing: it wires the link the part already rendered, so the element never changes.
const LazyDropWiring = React.lazy(() =>
  import("@/components/ui/breadcrumb-drop-target").then((module) => ({
    default: module.BreadcrumbDropWiring,
  })),
);

/**
 * `BreadcrumbDropTarget` — a breadcrumb link that rows dragged from a `DataList` (or any
 * `useDragInto` source in the same `dragScope`) can be dropped on: moving items up to a parent
 * folder by dropping them on its crumb. It renders `BreadcrumbLink`, so it is still the link it
 * was; while a drag is over it, it washes in the primary tint (`data-drop-over`), or the
 * destructive tint when it refuses (`data-drop-invalid`). Pointer only — the keyboard path is the
 * host's "Move…" action. The drag code loads the first time a drop target mounts; until then
 * (and on the server) it is the same link without the drop wiring, marked `data-drop-pending` — one
 * element throughout, so focus and the ref stay on it when the wiring arrives.
 *
 * @example
 * <BreadcrumbItem>
 *   <BreadcrumbDropTarget
 *     href="/library/f/1"
 *     targetId="1"
 *     dragScope="library"
 *     onDropInto={({ ids, targetId }) => moveItems(ids, targetId)}
 *   >
 *     Projects
 *   </BreadcrumbDropTarget>
 * </BreadcrumbItem>
 */
export function BreadcrumbDropTarget({
  targetId,
  dragScope,
  onDropInto,
  canDropInto,
  onDropFiles,
  className,
  ref,
  ...props
}: BreadcrumbDropTargetProps) {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [state, setState] = React.useState<BreadcrumbDropState | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(setNode, ref), [ref]);
  return (
    <>
      <BreadcrumbLink
        ref={mergedRef}
        data-drop-target=""
        data-drop-pending={state ? undefined : ""}
        {...state}
        className={cn(dropTargetClasses, className)}
        {...props}
      />
      <React.Suspense fallback={null}>
        <LazyDropWiring
          node={node}
          targetId={targetId}
          dragScope={dragScope}
          onDropInto={onDropInto}
          canDropInto={canDropInto}
          onDropFiles={onDropFiles}
          onState={setState}
        />
      </React.Suspense>
    </>
  );
}

/** One entry in a `BreadcrumbSiblings` menu. */
export interface BreadcrumbSibling {
  /** A stable id, passed to `onSelect`. */
  id: string;
  /** The entry's name. */
  label: string;
  /** Where the entry goes. Without it, choosing the entry only calls `onSelect`. */
  href?: string;
  /** A leading icon (a folder or a file kind). */
  icon?: React.ReactNode;
  /** The segment the menu belongs to — marked with a check and `aria-current`. */
  current?: boolean;
}

/** Props accepted by `BreadcrumbSiblings`. */
export interface BreadcrumbSiblingsProps {
  /** The segment's siblings, the segment itself included (mark it `current`). */
  items: readonly BreadcrumbSibling[];
  /** The segment's name — the menu trigger's and the menu's accessible names are built from it. */
  label: string;
  /**
   * Called with an entry's id when it is chosen (after its link, when it has one).
   * @default undefined
   */
  onSelect?: (id: string) => void;
  /**
   * Called when the menu opens or closes — load the siblings on first open.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The siblings are loading: the menu shows `loadingMessage` in place of the entries.
   * @default false
   */
  loading?: boolean;
  /**
   * The element an entry's link renders — a router link such as `<Link />`.
   * @default <a />
   */
  linkRender?: React.ReactElement;
  /**
   * The trigger's accessible name.
   * @default (label) => `Items next to ${label}`
   */
  triggerLabel?: (label: string) => string;
  /**
   * Shown while `loading`.
   * @default "Loading…"
   */
  loadingMessage?: string;
  /**
   * Shown when there is nothing to list.
   * @default "Nothing else here"
   */
  emptyMessage?: string;
  /**
   * Extra classes on the trigger.
   * @default undefined
   */
  className?: string;
}

/**
 * `BreadcrumbSiblings` — a small chevron after a breadcrumb segment that opens a menu of the
 * segment's siblings, so a reader can jump sideways (another folder at the same level) without
 * going up first. The segment's own link is untouched; the menu is the DS `DropdownMenu`, so it
 * opens with Enter, Space or ↓ and moves with the arrow keys and type-ahead. Put it inside the
 * segment's `BreadcrumbItem`, after its link.
 *
 * @example
 * <BreadcrumbItem>
 *   <BreadcrumbLink href="/library/f/2">Projects</BreadcrumbLink>
 *   <BreadcrumbSiblings
 *     label="Projects"
 *     items={[
 *       { id: "1", label: "Clients", href: "/library/f/1" },
 *       { id: "2", label: "Projects", href: "/library/f/2", current: true },
 *     ]}
 *   />
 * </BreadcrumbItem>
 */
export function BreadcrumbSiblings({
  items,
  label,
  onSelect,
  onOpenChange,
  loading = false,
  linkRender,
  triggerLabel = (name) => `Items next to ${name}`,
  loadingMessage = "Loading…",
  emptyMessage = "Nothing else here",
  className,
}: BreadcrumbSiblingsProps) {
  return (
    <DropdownMenu onOpenChange={(open) => onOpenChange?.(open)}>
      <DropdownMenuTrigger
        data-slot="breadcrumb-siblings-trigger"
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={triggerLabel(label)}
            className={cn("text-muted-foreground", className)}
          />
        }
      >
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        data-slot="breadcrumb-siblings-menu"
        aria-busy={loading || undefined}
        className="max-h-80 min-w-48"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{label}</DropdownMenuLabel>
          {loading ? (
            <DropdownMenuItem disabled data-slot="breadcrumb-siblings-status">
              {loadingMessage}
            </DropdownMenuItem>
          ) : items.length === 0 ? (
            <DropdownMenuItem disabled data-slot="breadcrumb-siblings-status">
              {emptyMessage}
            </DropdownMenuItem>
          ) : (
            items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                data-slot="breadcrumb-siblings-item"
                data-current={item.current ? "" : undefined}
                aria-current={item.current ? "page" : undefined}
                onClick={() => onSelect?.(item.id)}
                render={
                  item.href !== undefined
                    ? React.cloneElement(linkRender ?? <AppLink />, {
                        href: item.href,
                      })
                    : undefined
                }
              >
                {item.icon}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.current ? <Check aria-hidden="true" /> : null}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** One step of a `BreadcrumbTrail`. */
export interface BreadcrumbTrailStep {
  /** A stable key (defaults to the index). */
  key?: string;
  /** The step's name. */
  label: string;
  /** Where the step goes. The last step is the current page and is never a link. */
  href?: string;
  /**
   * Props for the step's `BreadcrumbItem` — `data-*` attributes, or `onDragOver`/`onDrop` for a
   * native drop target.
   * @default undefined
   */
  itemProps?: React.ComponentPropsWithoutRef<"li"> &
    Record<`data-${string}`, string | undefined>;
  /**
   * The step is a tab of the step before it (a record's Activity under the record): not a level
   * of its own. The compact trail's way back goes past that record to the step before it, so a
   * record's tabs all read "‹ Leads", as its Overview does.
   * @default false
   */
  tab?: boolean;
}

/** Props accepted by `BreadcrumbTrail`. */
export interface BreadcrumbTrailProps extends Omit<
  React.ComponentPropsWithRef<"nav">,
  "children"
> {
  /** The steps, root first; the last one is the current page. */
  steps: readonly BreadcrumbTrailStep[];
  /**
   * The element a step's link renders — a router link such as `<Link />`.
   * @default <a />
   */
  linkRender?: React.ReactElement;
  /**
   * Render an earlier step's content yourself (a `BreadcrumbDropTarget`, say). Return `undefined`
   * for the default link.
   * @default undefined
   */
  renderStep?: (step: BreadcrumbTrailStep, index: number) => React.ReactNode;
  /**
   * Render the current (last) step's content yourself. Return `undefined` for the default
   * `BreadcrumbPage`.
   * @default undefined
   */
  renderCurrent?: (step: BreadcrumbTrailStep, index: number) => React.ReactNode;
  /**
   * The "…" menu trigger's accessible name.
   * @default "Show path"
   */
  collapsedLabel?: string;
  /**
   * The compact trail for a narrow header: `‹` and the parent's name, one link back to the
   * parent — the nearest earlier step with an `href`. The name shows whole or not at all: past the
   * trail's room the link drops to `‹` alone (its accessible name still says where it goes), never
   * a name cut mid-word ("Projec…"). `true` always; `"auto"` while the trail's container is
   * narrower than 40rem — a phone's header, a split view. The link renders `linkRender`;
   * `renderStep`, `renderCurrent` and drop targets belong to the full trail.
   * @default false
   */
  compact?: boolean | "auto";
  /**
   * The compact link's accessible name, from the parent's name (it contains it, so a voice user
   * can say what they see).
   * @default (parent) => `Back to ${parent}`
   */
  backLabel?: (parent: string) => string;
}

/**
 * `BreadcrumbTrail` — a breadcrumb that stays on one line. When the steps do not fit, the middle
 * steps fold into a "…" menu first (the oldest first, keeping the root and the current page's
 * parent), and only when nothing is left to fold does the current step shorten with an ellipsis —
 * its full name in a tooltip on hover and focus, so a long record name never overflows the header.
 * Each step is measured at its natural width, so the trail folds exactly as much as it must.
 *
 * @example
 * <BreadcrumbTrail
 *   linkRender={<Link />}
 *   steps={[
 *     { label: "Library", href: "/library" },
 *     { label: "Shared", href: "/library/shared" },
 *     { label: "Clients", href: "/library/f/1" },
 *     { label: "Quarterly review.docx" },
 *   ]}
 * />
 */
export function BreadcrumbTrail({
  steps,
  linkRender,
  renderStep,
  renderCurrent,
  collapsedLabel = "Show path",
  compact = false,
  backLabel = (parent) => `Back to ${parent}`,
  className,
  ref,
  ...props
}: BreadcrumbTrailProps) {
  const last = steps.length - 1;
  // Foldable: every step after the root and before the parent.
  const foldable = Math.max(0, last - 2);
  const [folded, setFolded] = React.useState(0);
  const [narrow, setNarrow] = React.useState(false);
  const compactNow = compact === true || (compact === "auto" && narrow);
  const navRef = React.useRef<HTMLElement | null>(null);
  const measureRef = React.useRef<HTMLOListElement | null>(null);
  // The compact link's name: bare (‹ alone) while the room it is given is narrower than the name.
  const backNameRef = React.useRef<HTMLSpanElement | null>(null);
  const [bare, setBare] = React.useState(false);
  const mergedRef = React.useMemo(() => mergeRefs(navRef, ref), [ref]);

  React.useLayoutEffect(() => {
    const nav = navRef.current;
    const measure = measureRef.current;
    if (!nav || !measure) return;
    const fit = () => {
      const width = nav.clientWidth;
      // "auto": the container decides, not the trail — compact, the trail is narrower than the
      // room it has, and measuring itself would keep it compact for good.
      if (compact === "auto") {
        const room = nav.parentElement?.clientWidth ?? width;
        const rem =
          parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        setNarrow(room < 40 * rem);
      }
      const gap = parseFloat(getComputedStyle(measure).columnGap) || 0;
      const widthOf = (selector: string) =>
        measure.querySelector(selector)?.getBoundingClientRect().width ?? 0;
      const step = [...measure.querySelectorAll("[data-measure-step]")].map(
        (node) => node.getBoundingClientRect().width,
      );
      const separator = widthOf("[data-measure-separator]");
      const ellipsis = widthOf("[data-measure-ellipsis]");
      const total = (count: number) => {
        const shown = step.filter((_, index) => index === 0 || index > count);
        const items = shown.length + (count > 0 ? 1 : 0);
        return (
          shown.reduce((sum, w) => sum + w, 0) +
          (count > 0 ? ellipsis : 0) +
          (items - 1) * (separator + 2 * gap)
        );
      };
      let next = 0;
      while (next < foldable && total(next) > width + 0.5) next++;
      setFolded(next);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(nav);
    observer.observe(measure);
    if (compact === "auto" && nav.parentElement)
      observer.observe(nav.parentElement);
    return () => observer.disconnect();
  }, [foldable, steps, compact]);

  // The compact name shows whole or not at all (polish Phase A: "Projec…" in a phone's bar).
  // The name keeps its box while hidden, so the measure never feeds on its own result.
  React.useLayoutEffect(() => {
    const name = backNameRef.current;
    if (!compactNow || !name) return;
    const fit = () => setBare(name.scrollWidth > name.clientWidth + 0.5);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(name);
    return () => observer.disconnect();
  }, [compactNow, steps]);

  const content = (step: BreadcrumbTrailStep, index: number) => {
    if (index === last) {
      const current = renderCurrent?.(step, index);
      if (current !== undefined) return current;
      // The current step is the one that shortens. `TruncatedText` puts the full name in a
      // tooltip on hover and keyboard focus (a tap-toggle on touch) once it is clipped.
      return (
        <BreadcrumbPage className="block min-w-0">
          <TruncatedText>{step.label}</TruncatedText>
        </BreadcrumbPage>
      );
    }
    const custom = renderStep?.(step, index);
    if (custom !== undefined) return custom;
    if (step.href === undefined) return <span>{step.label}</span>;
    return (
      <BreadcrumbLink render={linkRender} href={step.href}>
        {step.label}
      </BreadcrumbLink>
    );
  };
  const hidden = steps.slice(1, 1 + folded);
  // The compact trail's way back: the nearest earlier step that is a link. On a record's tab the
  // record itself is the page, not a level above it: the way back starts before it.
  const backFrom = steps[last]?.tab ? last - 1 : last;
  const parent =
    steps
      .slice(0, Math.max(0, backFrom))
      .reverse()
      .find((step) => step.href !== undefined) ?? null;

  return (
    <Breadcrumb
      ref={mergedRef}
      data-slot="breadcrumb-trail"
      data-folded={(!compactNow && folded) || undefined}
      data-compact={compactNow ? "" : undefined}
      className={cn("relative min-w-0", className)}
      {...props}
    >
      <BreadcrumbList className="flex-nowrap">
        {compactNow ? (
          <BreadcrumbItem
            data-slot="breadcrumb-trail-compact"
            className="max-w-full min-w-0"
          >
            {parent ? (
              <BreadcrumbLink
                // The step's href on the router's link: a `linkRender` carrying its own `href`
                // (`<Link href="/" />`) would otherwise win.
                render={React.cloneElement(linkRender ?? <AppLink />, {
                  href: parent.href,
                })}
                aria-label={backLabel(parent.label)}
                // A ghost button's shape on a real link. No negative margin: it would come off the
                // trail's own width and clip the name it was sized to hold. Too tight for the whole
                // name, ‹ stays alone, a 36px target.
                data-bare={bare ? "" : undefined}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "max-w-full justify-start gap-0.5 ps-0.5 pe-2 text-base font-medium text-foreground hover:text-foreground",
                )}
              >
                <ChevronLeft
                  aria-hidden
                  className="size-5.5 text-muted-foreground rtl:-scale-x-100"
                />
                {/* Whole or hidden: never shown cut. The link's name says where it goes either way. */}
                <span
                  ref={backNameRef}
                  aria-hidden
                  className="min-w-0 overflow-hidden whitespace-nowrap in-data-bare:invisible"
                >
                  {parent.label}
                </span>
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage className="block min-w-0">
                <TruncatedText>{steps[last]?.label ?? ""}</TruncatedText>
              </BreadcrumbPage>
            )}
          </BreadcrumbItem>
        ) : null}
        {compactNow
          ? null
          : steps.map((step, index) => {
              if (index > 0 && index <= folded) {
                if (index !== 1) return null;
                return (
                  <React.Fragment key="folded">
                    <BreadcrumbSeparator />
                    <BreadcrumbItem data-slot="breadcrumb-trail-folded">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label={collapsedLabel}
                            />
                          }
                        >
                          <BreadcrumbEllipsis />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuGroup>
                            {hidden.map((item, offset) => (
                              <DropdownMenuItem
                                key={item.key ?? offset + 1}
                                disabled={item.href === undefined}
                                render={
                                  item.href !== undefined
                                    ? React.cloneElement(
                                        linkRender ?? <AppLink />,
                                        {
                                          href: item.href,
                                        },
                                      )
                                    : undefined
                                }
                              >
                                {item.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </BreadcrumbItem>
                  </React.Fragment>
                );
              }
              return (
                <React.Fragment key={step.key ?? index}>
                  {index > 0 ? <BreadcrumbSeparator /> : null}
                  <BreadcrumbItem
                    {...step.itemProps}
                    data-current={index === last ? "" : undefined}
                    // Earlier steps keep their width; only the current step shortens.
                    className={cn(
                      step.itemProps?.className,
                      "whitespace-nowrap",
                      index === last ? "min-w-0" : "shrink-0",
                    )}
                  >
                    {content(step, index)}
                  </BreadcrumbItem>
                </React.Fragment>
              );
            })}
      </BreadcrumbList>
      {/* Every step at its natural width, measured and never seen. */}
      {/* A zero-size clip, so the measuring row never widens the page. */}
      <div className="pointer-events-none invisible absolute start-0 top-0 size-0 overflow-hidden">
        <ol
          ref={measureRef}
          aria-hidden="true"
          inert
          className="flex w-max items-center gap-1.5 text-sm whitespace-nowrap"
        >
          {steps.map((step, index) => (
            <li
              key={step.key ?? index}
              data-measure-step=""
              className="inline-flex items-center gap-1"
            >
              <span>{step.label}</span>
            </li>
          ))}
          <BreadcrumbSeparator data-measure-separator="" />
          <li data-measure-ellipsis="">
            <Button
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              aria-label={collapsedLabel}
            >
              <BreadcrumbEllipsis />
            </Button>
          </li>
        </ol>
      </div>
    </Breadcrumb>
  );
}
