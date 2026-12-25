// @vegastack selection-bar@0.205.10 sha256-cWUERiydYrRSyIabQ0adlCrYFSPhkcRhr7CUi7JykSA=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { XIcon } from "lucide-react";
import {
  ActionBar,
  ActionBarButton,
  type ActionBarProps,
} from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";

/* ---
`SelectionBar` is the list-selection recipe over `ActionBar`: the floating capsule a list shows
once a row is ticked. It reads "3 selected", offers "Select all 5" (or "Select all matching" when
the list is filtered, then "All matching selected"), the host's two primary actions and its ⋯
menu, and × to clear. It owns no selection: the host keeps the ids and decides what "all
matching" means (only the rows the person may change, across pages); the bar takes counts and
handlers. The row's checkbox takes the place of its lead (photo, tile) — nothing is reserved for
it — which is the row's business, not the bar's.

It is ActionBar's positioning, docking, motion, toolbar keys and live region, drawn as the
design's floating bar: the popover fill on the floating edge and shadow, 44px tall.
--- */

/** Props accepted by `SelectionBar`. */
export interface SelectionBarProps extends Omit<
  ActionBarProps,
  "status" | "children" | "open" | "end" | "secondaryActions"
> {
  /**
   * How many rows are selected. The bar shows while it is above 0. `null` — every matching row is
   * selected and nobody has counted them: it reads "All matching selected", with no number.
   */
  count: number | null;
  /**
   * How many rows "all" would select: the eligible rows only (those the person may change), across
   * pages. With `onSelectAllMatching`, "Select all {n}" shows while not every one is selected.
   * @default undefined
   */
  matchingCount?: number;
  /**
   * The list is filtered: the offer reads "Select all matching" (no number), and once taken "All
   * matching selected".
   * @default false
   */
  filtered?: boolean;
  /**
   * Every matching row is selected (the host's flag, as rows beyond the page are not loaded): the
   * offer gives way to "All matching selected" when `filtered`, and the count reads "All 124
   * selected" when not.
   * @default false
   */
  allMatching?: boolean;
  /** Selects every matching row; the offer shows only when it is set. @default undefined */
  onSelectAllMatching?: () => void;
  /**
   * The actions: the two primary ones and the ⋯ menu, each an `ActionBarButton` (a menu's trigger
   * rendered through one) so they join the bar's arrow-key order.
   */
  actions: React.ReactNode;
  /** Clears the selection (×, and Escape is the host's). */
  onClose: () => void;
  /** The × button's name. @default "Clear selection" */
  closeLabel?: string;
}

/**
 * `SelectionBar` — the floating bar of a list selection: the count, "Select all matching", the
 * host's actions and × to clear. Shown while `count > 0`; it takes counts and handlers and owns no
 * selection.
 * @example
 * <SelectionBar
 *   count={selected.size}
 *   matchingCount={eligible}
 *   allMatching={allMatching}
 *   onSelectAllMatching={selectAllMatching}
 *   onClose={clear}
 *   actions={<><ActionBarButton><PencilIcon />Edit spec</ActionBarButton><ActionBarButton>Change status</ActionBarButton></>}
 * />
 */
export function SelectionBar({
  count,
  matchingCount,
  filtered = false,
  allMatching = false,
  onSelectAllMatching,
  actions,
  onClose,
  closeLabel = "Clear selection",
  "aria-label": ariaLabel = "Selection",
  pending = false,
  className,
  ...props
}: SelectionBarProps) {
  // "All 124 selected" for a whole unfiltered list; a filtered one says which rows "all" are.
  const everyRow = allMatching && !filtered;
  const counted =
    count === null
      ? "All matching selected"
      : `${everyRow ? "All " : ""}${count.toLocaleString("en")} selected`;
  const saysMatching = allMatching && filtered && count !== null;
  const offer =
    onSelectAllMatching &&
    !allMatching &&
    count !== null &&
    (matchingCount ?? Infinity) > count
      ? filtered || matchingCount == null
        ? "Select all matching"
        : `Select all ${matchingCount.toLocaleString("en")}`
      : null;
  return (
    <ActionBar
      open={count === null || count > 0}
      pending={pending}
      aria-label={ariaLabel}
      announcement={saysMatching ? `${counted}, all matching` : counted}
      status={
        <span
          data-slot="selection-bar-status"
          className="flex items-center gap-2 text-sm whitespace-nowrap"
        >
          <span
            data-slot="selection-bar-count"
            className="font-medium text-foreground tabular-nums"
          >
            {counted}
          </span>
          {saysMatching ? (
            <span className="text-small text-muted-foreground">
              All matching selected
            </span>
          ) : offer ? (
            <ActionBarButton
              data-slot="selection-bar-select-all"
              // It sits in the status, outside the actions ActionBar holds while pending: a
              // bulk operation in flight must not have its selection change underneath it.
              disabled={pending}
              onClick={onSelectAllMatching}
              render={<Button variant="inline" className="text-small" />}
            >
              {offer}
            </ActionBarButton>
          ) : null}
          <span aria-hidden className="mx-2 h-5 w-px bg-border" />
        </span>
      }
      end={
        <ActionBarButton
          data-slot="selection-bar-close"
          aria-label={closeLabel}
          onClick={onClose}
          // The bar spans the screen on a phone: × holds its end.
          className="ms-auto"
          render={<Button variant="ghost" size="icon-sm" />}
        >
          <XIcon aria-hidden />
        </ActionBarButton>
      }
      className={cn(
        "h-11 gap-1 border-popover-border bg-popover py-0 pe-1.5 text-popover-foreground shadow-floating",
        className,
      )}
      {...props}
    >
      {actions}
    </ActionBar>
  );
}
