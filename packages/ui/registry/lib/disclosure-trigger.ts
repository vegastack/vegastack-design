// @vegastack disclosure-trigger@0.188.0 sha256-APTQrdx9UsN+DTS0KdcCSBhHX58DV+7cjMNvDWG4+Bs=

/**
 * disclosure-trigger — the ONE recipe for a ghost `Button` that expands and collapses a section in
 * place (a collapsible header, a table group toggle), shared by `RecordDetailsSection`,
 * `SectionToggle`, `AgentPanel`'s header, `ShareDialog`'s audience toggle and the chat folds.
 *
 * Upstream's ghost Button paints `aria-expanded:bg-state-selected` because, on a menu or popover trigger,
 * `aria-expanded` means "my popup is open". On a disclosure it means "this section is expanded" —
 * the resting state of most sections — so the grey would make every open section look pressed.
 * A disclosure therefore takes two things together:
 *
 * - `disclosureTriggerClasses` in its `className` (through `cn`): no fill while expanded.
 * - `data-disclosure=""` on the element: the `state-layer` utility keeps its hover and press layer
 *   on an expanded disclosure (COL-24), so an open section answers the pointer exactly as a closed
 *   one does. Without the marker an expanded trigger takes no hover layer, as a popup trigger must.
 *
 * Ink is the caller's: a trigger that rests on `text-muted-foreground` restates it under
 * `aria-expanded:` itself. Every class is a literal so a consumer's Tailwind scanner sees it.
 */

/** Clears the ghost Button's popup-open fill on an expanded section; pair it with `data-disclosure`. */
export const disclosureTriggerClasses = "aria-expanded:bg-transparent";
