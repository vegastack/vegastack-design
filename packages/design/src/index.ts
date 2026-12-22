import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
// TYPE-ONLY. This entry is server-safe by contract (see the @internal note below and
// tsup.config.ts): it must not touch a React runtime value, because under the
// `react-server` condition most React hooks are `undefined` and any Server Component
// importing `cn` would crash on import. `import type` is erased at build, so `mergeRefs`
// can be typed against React's ref shapes without pulling React into the module graph.
import type * as React from "react";
import { BEHAVIOUR } from "./behaviour.generated";
import {
  proseClassName as baseProse,
  proseDocument as documentProse,
  proseReading as readingProse,
} from "./prose";

// BRD-12 (ours, operator 2026-11-16): the corner roles are radius utilities. tailwind-merge only
// knows the stock radius scale, so without this `cn("rounded-item", "rounded-card")` kept BOTH and
// the role that sorts later in the stylesheet won regardless of order. Teaching its `radius` theme
// the role names makes a later role replace an earlier one, like any other conflicting utility.
// TYP-21 (ours, Regent operator 2026-11-18; design refresh DS-2.1): the named font-size steps
// (`text-page-title`, `text-small`, `text-chat`, the serif `text-display-*` and `text-quote`).
// Untaught, tailwind-merge reads one as a text COLOUR, so `cn("text-page-title", "text-foreground")`
// dropped the size; taught, each conflicts only with other font sizes, as `text-2xl` does.
const CORNER_ROLES = [
  "control",
  "segment",
  "icon",
  "capsule",
  "chip",
  "inline",
  "mark",
  "item",
  "block",
  "card",
  "bubble",
  "overlay",
  "tile",
  "popover",
  "composer-inner",
] as const;
// L17 (polish #1193): the edge-fade utilities each own the element's `mask-image` and scroll-driven
// `animation`, so two never combine — the one that sorts later in the stylesheet won regardless of
// order, and a call site could not turn a part's `scroll-fade-b` into `scroll-fade-y`. One class
// group makes the later fade replace the earlier, like any other conflicting utility.
const SCROLL_FADES = [
  "scroll-fade",
  ...["x", "y", "t", "b", "l", "r", "s", "e"].map(
    (edge) => `scroll-fade-${edge}`,
  ),
  "scroll-area-fade-x",
  "scroll-area-fade-y",
  "scroll-area-fade-xy",
];
const twMerge = extendTailwindMerge<"scroll-fade">({
  extend: {
    theme: {
      radius: [...CORNER_ROLES],
      // Type roles beyond the T1 ramp (TYP-21, TYP-22, DS-2.1): font sizes, so `text-foreground`
      // never drops them.
      text: [
        "page-title",
        "reading-title",
        "2xs",
        "small",
        "chat",
        "document",
        "document-h1",
        "document-h2",
        "document-h3",
        "quote",
        "display-sm",
        "display-md",
        "display-lg",
        "display-xl",
        "sheet-title",
      ],
    },
    classGroups: {
      "scroll-fade": SCROLL_FADES,
    },
  },
});

/**
 * Merges Tailwind CSS class names with intelligent conflict resolution.
 *
 * Combines `clsx` for conditional classes and `tailwind-merge` to handle
 * conflicting Tailwind utilities (e.g., `px-2` and `px-4` → keeps last one).
 *
 * @param inputs - Class names, objects, arrays, or conditional values
 * @returns Merged and deduplicated class string
 *
 * @example
 * cn('px-2 py-1', 'px-4') // 'py-1 px-4'
 * cn('text-foreground', isError && 'text-destructive-text')
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export type { ClassValue };

/**
 * DELETED BY THE SHADCN RESET (Batch 1, 2026-09-18), with no replacement and no alias
 * (mandate § 1, non-negotiable 2): `"hover:bg-accent"`, `"group-hover/wash:bg-accent"`,
 * the family's own hover wash, `FillTone`, `"rounded-lg border border-input bg-transparent transition-colors outline-none placeholder:text-muted-foreground focus:border-ring/70 not-focus:aria-invalid:border-destructive not-focus:data-invalid:border-destructive disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 dark:bg-input/30 dark:disabled:bg-input/80"`, `"rounded-lg border border-input bg-transparent transition-colors focus-within:border-ring/70 data-focused:border-ring/70 not-focus-within:aria-invalid:border-destructive not-focus-within:has-aria-invalid:border-destructive not-focus-within:data-invalid:border-destructive has-disabled:cursor-not-allowed has-disabled:bg-input/50 has-disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 dark:bg-input/30"` and the selected-chip recipe.
 *
 * Every one of them was a shared class-string recipe over the surface ladder, the alpha ladder and
 * the `<family>-subtle` tokens — the vocabulary this reset removes. COL-4/COL-5/COL-6/COL-8/COL-9
 * and FRM-1 are all decided as **shadcn**, which means the component, not a shared constant, owns
 * its own hover and pressed chrome, exactly as upstream writes it. The call sites were migrated to
 * upstream's own strings in this batch; Batches 2-7 replace those components with upstream's files.
 */

/**
 * @internal Registry theme-scope plumbing lives at `@vegastack/design/theme-scope`, NOT here.
 * It calls `React.createContext()` at module scope, which is `undefined` under the `react-server`
 * condition — re-exporting it from this entry would make every Server Component that imports
 * `cn` crash on import. This entry stays server-safe by contract (see tsup.config.ts).
 * Product code never reaches for either symbol; the canonical overlays apply the scope.
 */

/**
 * Interaction timing constants (ms) — design decisions, not magic numbers (register P2-14). The values
 * are the `behaviour-*` design tokens (DS-2.3), generated into `behaviour.generated.ts`.
 * Single source for every JS-driven delay in the registry; change one value and every
 * component that expresses that role follows.
 */
export const TIMINGS = {
  /** How long transient success feedback holds before reverting (CopyButton "Copied ✓"). */
  feedbackRevertMs: BEHAVIOUR.feedbackRevertMs,
  /** Debounce before auto-persisting a text field (AutoSaveInput). */
  autoSaveDebounceMs: BEHAVIOUR.autosaveDebounceMs,
  /**
   * Debounce before a typed search query is sent (SearchInput's settled value, FilterBar
   * search, `useAsyncSearch`). Short enough to feel like type-ahead, long enough that one
   * word is one request; {@link TIMINGS.autoSaveDebounceMs} is too slow for this role.
   */
  searchDebounceMs: BEHAVIOUR.searchDebounceMs,
  /** Hover delay before a rich preview (HoverCard) opens — guards accidental opens. */
  hoverOpenDelayMs: BEHAVIOUR.hoverOpenDelayMs,
  /** Hover delay before a rich preview closes — lets the pointer travel into the card. */
  hoverCloseDelayMs: BEHAVIOUR.hoverCloseDelayMs,
  /**
   * Hover delay before a tooltip opens. A tooltip is a cheap label, not a preview, so it is
   * deliberately much faster than {@link TIMINGS.hoverOpenDelayMs} — long enough that sweeping
   * across a toolbar does not flash five tips, short enough that a deliberate hover feels
   * instant. Base UI's `Tooltip.Provider` grouping then opens adjacent tips with no delay at
   * all. Set once, in the app-root provider.
   */
  tooltipOpenDelayMs: BEHAVIOUR.tooltipOpenDelayMs,
  /**
   * Delay before a tooltip closes. Zero: a tooltip has nothing to travel into (it is not
   * hoverable content, unlike a HoverCard), so holding it after the pointer leaves only
   * obscures what the user moved on to.
   */
  tooltipCloseDelayMs: BEHAVIOUR.tooltipCloseDelayMs,
} as const;

/**
 * Floating-surface positioning constants (px) — the unified sideOffset/collisionPadding
 * pair (register P2-14). Two offset roles, one collision padding:
 * - `sideOffsetAttached` (4): menu-like popups that read as attached to their trigger
 *   (dropdown, context menu, select, emoji picker).
 * - `sideOffsetDetached` (8): floating panels that read as detached (popover, hover-card,
 *   tooltip).
 * Submenus deliberately use 0 (flush) and are not part of this contract.
 * - `collisionPadding` (8): OVL-29, the popup gutter. Every positioner (popover, menus, select,
 *   combobox, tooltip, hover card, navigation menu, anchored toast, comment margin) keeps this
 *   far from the viewport edge, so a popup never sits flush against the window.
 */
export const FLOATING = {
  sideOffsetAttached: BEHAVIOUR.offsetAttached,
  sideOffsetDetached: BEHAVIOUR.offsetDetached,
  collisionPadding: BEHAVIOUR.collisionPadding,
} as const;

/**
 * The prose recipe — one token vocabulary for rendered rich text, worn by `MarkdownView`'s root and
 * `TextEdit`'s editor surface so both render identical computed styles (audit B4-09). See
 * `./prose.ts` for why it is expressed as descendant variants rather than per-element classes.
 */
export {
  prose,
  proseClassName,
  proseDocument,
  proseReading,
  type ProseElement,
  type ProseDocumentElement,
  type ProseReadingElement,
} from "./prose";

/**
 * The document type scale as one class string: the base `prose` recipe with the `proseDocument`
 * overlay merged over it (TYP-20) — what `MarkdownView` and `TextEdit` wear with
 * `typeScale="document"`. Merged once here, through `cn`, so every `[&_h1]:text-lg` of the base
 * recipe yields to its document value and nothing pays for a `tailwind-merge` pass per render.
 *
 * @example
 * <article className={proseDocumentClassName}>…</article>
 */
export const proseDocumentClassName: string = cn(
  baseProse,
  Object.values(documentProse).join(" "),
);

/**
 * The reading type scale as one class string: the base `prose` recipe with the `proseReading`
 * overlay merged over it — what `MarkdownView` wears with `typeScale="reading"` (a chat answer, an
 * Ask AI answer, a generated summary). Merged once here, through `cn`.
 *
 * @example
 * <div className={proseReadingClassName}>…</div>
 */
export const proseReadingClassName: string = cn(
  baseProse,
  Object.values(readingProse).join(" "),
);

/**
 * Fan one DOM node out to several refs — a forwarded `ref` prop plus one or more internal
 * refs — as a single ref callback. Skips `null`/`undefined` entries, so an optional
 * forwarded ref needs no guard at the call site. Handles both ref shapes React 19 accepts:
 * a callback ref is invoked, an object ref has its `.current` assigned.
 *
 * This lives in `@vegastack/design` rather than in any one component because ref-as-prop
 * (React 19, no `forwardRef`) makes "the component needs the node AND has to forward it"
 * the normal case, not a special one — it was hand-inlined in nine registry files and
 * exported from `use-animation-replay` before this. It touches no React runtime value
 * (only ref objects the caller already holds), so it is server-safe like `cn`.
 *
 * **Not memoized.** Calling it produces a NEW function every time, and React detaches a
 * changed ref callback (runs its cleanup; legacy callbacks receive `null`) and reattaches it on every render. Wrap the
 * CALL at the call site when the inputs are stable:
 *
 * @example
 * const mergedRef = React.useMemo(() => mergeRefs(ref, internalRef), [ref]);
 * return <input ref={mergedRef} />;
 *
 * @example
 * // A ref callback that also does work — merge it with the forwarded ref
 * const setRef = React.useCallback(
 *   (node: HTMLDivElement | null) => { setContainer(node); },
 *   [],
 * );
 * const mergedRef = React.useMemo(() => mergeRefs(ref, setRef), [ref, setRef]);
 */
export function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | null | undefined>
): React.RefCallback<T> {
  return (node: T | null) => {
    const cleanups = refs.map((ref) => {
      if (ref == null) return undefined;
      if (typeof ref === "function") {
        const cleanup = ref(node);
        return typeof cleanup === "function" ? cleanup : () => ref(null);
      }
      (ref as React.RefObject<T | null>).current = node;
      return () => {
        (ref as React.RefObject<T | null>).current = null;
      };
    });
    let cleaned = false;
    return () => {
      if (cleaned) return;
      cleaned = true;
      const errors: unknown[] = [];
      for (const cleanup of cleanups) {
        try {
          cleanup?.();
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length)
        throw new AggregateError(errors, "Merged ref cleanup failed");
    };
  };
}
