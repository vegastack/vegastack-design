// @vegastack panel-row@0.209.0 sha256-pyToWOu6K+ValQBipDwRE59NBt/cOswLMVVqW03QJno=

/**
 * panel-row — the ONE row of a panel that is made of rows: a menu's 28px line, for a popover whose
 * lines are a `Button`, a borderless `SelectTrigger` or a label with a switch (Sort, Group by, Display,
 * a filter's Clear). The panel is padded `p-1.25`, as every bordered menu is (a 16px corner less the
 * 1px border and 5px of padding is the row's 10px corner), so every row's fill stands 6px from the
 * panel's edge at both sides and every title, row, field text and last action starts 14px in.
 *
 * A row keeps no room for what can't be seen: a control on it is there at rest, or lies over its end
 * (`row-end-overlay`).
 *
 * Every class is a literal so a consumer's Tailwind scanner sees it.
 */

/** A row, 44px on a touch screen. `ps`/`pe`, not `px`: a `SelectTrigger` states its own padding so, and `px` would lose to it. */
export const panelRowClasses =
  "h-7 pointer-coarse:h-11 min-w-0 rounded-item border-0 ps-2 pe-2 text-sm font-normal [&_svg:not([class*='size-'])]:size-4";

/** A flush `SortableList` of rows: they stand one under the other, 44px each on a touch
 *  screen (a `SelectTrigger` in one keeps its own height). */
export const panelRowListClasses =
  "**:data-[slot=sortable-list-item]:py-0 pointer-coarse:**:data-[slot=sortable-list-item]:min-h-11";

/** The last row, "Add sort": its + where the rows' text or grips start, its words 36px in. */
export const panelAddRowClasses =
  "w-full justify-start gap-1.5 text-muted-foreground";

/** A row's words 36px in, on the title's and the add row's, while it has no grip. */
export const panelRowWordsClasses = "ps-7.5";

/** The same beside a 24px grip: the row's fill runs under the grip, one band as wide as any row's. */
export const panelRowUnderGripClasses =
  "-ms-6 w-[calc(100%+--spacing(6))] ps-7.5";

/** The quiet heading over rows. */
export const panelLabelClasses =
  "flex h-6 items-center px-2 text-xs text-muted-foreground";
