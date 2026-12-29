// @vegastack panel-row@0.224.0 sha256-xlX9iKrE972LcKBJR9ik2icx/3h2RT/XqB8mMOQlIdA=

/**
 * panel-row — the ONE row of a panel that is made of rows: a menu's 28px line, for a popover whose
 * lines are a `Button`, a borderless `SelectTrigger` or a label with a switch (Sort, Group by, Display,
 * a filter's Clear). The panel is padded `p-1.25`, as every bordered menu is (a 16px corner less the
 * 1px border and 5px of padding is the row's 10px corner), so every row's fill stands 6px from the
 * panel's edge at both sides and every title, row, field text and last action starts 14px in.
 *
 * A row keeps no room for what can't be seen: a control on it is there at rest.
 *
 * Every class is a literal so a consumer's Tailwind scanner sees it.
 */

/** A row, 44px with 16px words on a touch screen. `ps`/`pe`, not `px`: a `SelectTrigger` states its own padding so, and `px` would lose to it.
 *  At 44px the row is its own touch target: a small button's wider hit area is taken back, so the
 *  last row of a list doesn't reach past it and make the list scroll. */
export const panelRowClasses =
  "h-7 pointer-coarse:h-11 pointer-coarse:after:inset-0 min-w-0 rounded-item border-0 ps-2 pe-2 text-sm pointer-coarse:text-base font-normal [&_svg:not([class*='size-'])]:size-4";

/** A flush `SortableList` of rows: they stand one under the other, 28px apart (TBH-6), 44px each on a touch
 *  screen (a `SelectTrigger` in one keeps its own height). The gap rule names the group twice, so it
 *  outranks `SortableList`'s own `has-data-[size=*]:gap-0.5` without `!`. */
export const panelRowListClasses =
  "[&_[data-slot=item-group][role=list]]:gap-0 **:data-[slot=sortable-list-item]:py-0 pointer-coarse:**:data-[slot=sortable-list-item]:min-h-11";

/** The last row, "Add sort": its + where the rows' text or grips start, its words 36px in
 *  (44px on touch, past a grip's touch area). */
export const panelAddRowClasses =
  "w-full justify-start gap-1.5 pointer-coarse:gap-3.5 text-xs font-medium pointer-coarse:text-base pointer-coarse:font-normal text-muted-foreground";

/** A row's words 36px in (44px on touch), on the title's and the add row's, while it has no grip. */
export const panelRowWordsClasses = "ps-7.5 pointer-coarse:ps-9.5";

/** The same beside a 24px grip: the row's fill runs under the grip, one band as wide as any row's.
 *  On touch the grip's column is 37px, so its touch area ends where the words begin. */
export const panelRowUnderGripClasses =
  "-ms-6 w-[calc(100%+--spacing(6))] ps-7.5 pointer-coarse:-ms-9.25 pointer-coarse:w-[calc(100%+--spacing(9.25))] pointer-coarse:ps-9.5";

/** The quiet heading over rows. */
export const panelLabelClasses =
  "flex h-6 items-center px-2 text-xs text-muted-foreground";

/** A panel's search (OVL-11): a row as wide as the panel, its glyph on the rows' line, a hairline
 *  between it and what it filters. No box of its own. Every popup that searches draws this one. */
export const panelSearchClasses =
  "flex h-9 pointer-coarse:h-11 shrink-0 items-center gap-1.5 border-b border-border px-3.25 pointer-coarse:px-4.25 text-sm text-muted-foreground [&>svg]:size-4 [&>svg]:shrink-0";

/** A checkbox's look inside a row of a list with several choices (the row takes the press):
 *  Filter's value list and a select's phone rows. `data-checked` fills it. */
export const checkMarkClasses =
  "flex size-4 shrink-0 items-center justify-center rounded-mark border border-control-boundary text-primary-foreground dark:bg-input/30 data-checked:border-primary data-checked:bg-primary dark:data-checked:bg-primary [&>svg]:size-3.5";

/** The field in it: the rows' own size of words, and only the caret for a focus cue. */
export const panelSearchFieldClasses =
  "h-full min-h-6 w-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Ten whole rows, then the list scrolls (TBH-7): 28px rows (44 under a finger) and the hairlines
 * between them (`--list-dividers`, 1px and 5px on each side), so no row is cut in half at the end.
 */
export const TEN_ROWS =
  "max-h-[calc(17.5rem+var(--list-dividers,0)*0.6875rem)] pointer-coarse:max-h-[calc(27.5rem+var(--list-dividers,0)*0.6875rem)]";

/** The style that tells `TEN_ROWS` how many hairlines stand among the first ten rows. */
export const tenRows = (
  dividers: number,
): Record<"--list-dividers", number> | undefined =>
  dividers > 0 ? { "--list-dividers": dividers } : undefined;
