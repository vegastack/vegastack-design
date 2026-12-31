// @vegastack truncated-text@0.235.0 sha256-0YCrubiBnBVmLBmwiq0CqV2w8LBXxwOmjmdo9aJL9as=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import { useMediaQuery } from "@/components/ui/use-media-query";
import {
  measureOverflow,
  useOverflow,
  type OverflowAxis,
} from "@/components/ui/use-overflow";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Static `line-clamp-*` utilities, keyed by line count. Listing them as literal
 * class names (rather than building `line-clamp-${n}` at runtime) keeps the
 * classes detectable by Tailwind's content scanner and avoids dynamic class
 * generation. `lines={1}` uses `truncate` (single-line ellipsis) instead.
 */
const LINE_CLAMP: Record<number, string> = {
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
};

/**
 * Heading type is set tighter the larger it is (to -0.06em), and that comes off the last letter's
 * width too: the box ends before its ink does, and the clip cuts it. In a heading an empty inline
 * end follows the last letter, so the ink stays inside the box. It lies past the cut of a clipped
 * title, whose ellipsis stays where it is, and past nothing else: the box never outgrows its parent.
 * An editable title is a box of its own: after it the end would be an empty second line.
 */
const HEADING_END =
  "in-[:is(h1,h2,h3,h4,h5,h6)]:not-has-data-[slot=editable-cell]:after:ms-[0.125em] in-[:is(h1,h2,h3,h4,h5,h6)]:not-has-data-[slot=editable-cell]:after:content-['']";

/**
 * The ambient default for `focusable`, set by a host that owns its own keyboard
 * model. `null` means "no host" — a standalone truncation is focusable.
 *
 * WHY (audit B2-04 / decision D9): when text is clipped, the element becomes a
 * Tooltip trigger and takes `tabIndex=0` so keyboard users can read it. In a
 * 50-row table that is 50 extra tab stops layered on top of a data grid's own roving
 * cell focus — and CSS truncation never hides text from a screen reader, so the
 * tooltip only ever served sighted keyboard users. Geist and Linear do not make
 * truncated cells focusable either. Inside a grid or list the host turns it off;
 * standalone it stays on.
 */
const TruncationFocusContext = React.createContext<boolean | null>(null);

/** Props accepted by `TruncationFocusProvider`. */
export interface TruncationFocusProviderProps {
  /**
   * The `focusable` default for every `TruncatedText` / `IconText` /
   * `RelativeTime` beneath this provider. A component's own `focusable` prop
   * still wins.
   */
  focusable: boolean;
  /**
   * The region the default applies to — typically the rows of a grid or list.
   * @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `TruncationFocusProvider` — set the ambient `focusable` default for truncated
 * text inside a region that owns its own keyboard model.
 *
 * A grid or list host wraps its content in
 * `<TruncationFocusProvider focusable={false}>` so consumer-supplied cells do not
 * each become a tab stop (decision D9) — that is the contract `DataList` and
 * `DataGrid` adopt. Any single cell can still opt back in with `focusable`.
 *
 * @example
 * <TruncationFocusProvider focusable={false}>{rows}</TruncationFocusProvider>
 */
export function TruncationFocusProvider({
  focusable,
  children,
}: TruncationFocusProviderProps) {
  return (
    <TruncationFocusContext value={focusable}>
      {children}
    </TruncationFocusContext>
  );
}

const TextLinesContext = React.createContext<number | null>(null);

/**
 * How many lines the `TruncatedText`s inside show before they are cut, unless one says so itself:
 * a grid gives its cells one, a wrapped column's several. A tap inside is the host's (it opens a
 * cell's editor), so on touch a cut text never unfolds under it.
 *
 * @example
 * <TextLinesProvider lines={6}>{cells}</TextLinesProvider>
 */
export function TextLinesProvider({
  lines,
  children,
}: {
  /** The lines a text may take; `null` leaves the texts inside to themselves. */
  lines: number | null;
  children: React.ReactNode;
}) {
  return <TextLinesContext value={lines}>{children}</TextLinesContext>;
}

const TextHighlightContext = React.createContext<string | null>(null);

/**
 * The words a search is looking for, so the texts inside that ask (`useTextHighlight`, a grid's
 * text cells) mark them where they appear. With nothing searched it costs the texts nothing.
 *
 * @example
 * <TextHighlightProvider term={query}>{cells}</TextHighlightProvider>
 */
export function TextHighlightProvider({
  term,
  children,
}: {
  /** The searched words; empty or `null` marks nothing. */
  term: string | null | undefined;
  children: React.ReactNode;
}) {
  const trimmed = term?.trim() || null;
  return (
    <TextHighlightContext value={trimmed}>{children}</TextHighlightContext>
  );
}

/** The searched words to mark here, or `null` when nothing is searched. */
export function useTextHighlight(): string | null {
  return React.useContext(TextHighlightContext);
}

/**
 * `text` with each match of `term` (any case) marked as a search's match is (`Transcript`). With
 * no term, or none found, the text itself — a plain string, so a cell with nothing found renders
 * as it did. The match runs on the text as written (Unicode case folding, never a lowercased copy
 * whose lengths can differ), so a mark covers exactly the letters that matched.
 *
 * @example
 * <TruncatedText>{highlightText(name, useTextHighlight())}</TruncatedText>
 */
export function highlightText(
  text: string,
  term: string | null,
): React.ReactNode {
  if (!term) return text;
  const pattern = new RegExp(
    term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    "giu",
  );
  const parts: React.ReactNode[] = [];
  let from = 0;
  for (const match of text.matchAll(pattern)) {
    const at = match.index;
    if (match[0] === "") break;
    if (at > from) parts.push(text.slice(from, at));
    parts.push(
      <mark
        key={at}
        data-slot="text-highlight"
        className="rounded-mark bg-mark text-foreground [box-decoration-break:clone]"
      >
        {match[0]}
      </mark>,
    );
    from = at + match[0].length;
  }
  if (parts.length === 0) return text;
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}

/** The lines a text may take here: 1, unless a `TextLinesProvider` gives more. */
export function useTextLines(): number {
  return React.useContext(TextLinesContext) ?? 1;
}

/**
 * Resolve the effective `focusable`: the component's own prop, else the ambient
 * provider value, else `true` (standalone).
 */
export function useTruncationFocusable(focusable?: boolean): boolean {
  const ambient = React.useContext(TruncationFocusContext);
  return focusable ?? ambient ?? true;
}

/**
 * Whether the primary input cannot hover (touch phones/tablets), live — through the system's one
 * shared `matchMedia` subscription, so a grid of truncating cells adds no listener per cell.
 * SSR-safe: the server and hydration renders report `false` (hover-capable), which keeps the
 * pre-hydration render on the original Tooltip-only behaviour.
 */
function usePrefersNoHover(): boolean {
  return useMediaQuery("(hover: none)");
}

/**
 * Overflow, measured the cheapest way that still serves the element's job.
 *
 * When nothing at rest depends on the answer — the text is not a tab stop (a grid or list host
 * owns focus, decision D9) and the device can hover — it is measured only when the pointer
 * arrives, which is the only moment a sighted pointer user can ask for the full text. A grid that
 * mounts hundreds of cells per scroll tick then pays nothing per cell: no observation, no
 * layout read, no Tooltip. Otherwise (a tab stop must exist only when clipped, or a touch
 * disclosure must be in place before the tap) it is observed live with `useOverflow`.
 */
function useTruncation(
  node: HTMLElement | null,
  {
    axis,
    paused,
    content,
    onContact,
  }: {
    axis: OverflowAxis;
    paused: boolean;
    content: unknown;
    /** Measure on contact instead of observing. */
    onContact: boolean;
  },
): {
  truncated: boolean;
  onPointerEnter:
    ((event: React.PointerEvent<HTMLElement>) => void) | undefined;
} {
  const observed = useOverflow(node, {
    axis,
    paused: paused || onContact,
    deps: [content],
  });
  // Re-read on every contact, so content or a column width that changed since the last one is
  // seen the next time someone points at it.
  const [probed, setProbed] = React.useState(false);
  // New content under a resting pointer is looked at again (an untouched cell is not).
  React.useEffect(() => {
    if (!onContact || !node || paused) return;
    if (!(node.parentElement ?? node).matches(":hover")) return;
    const next = measureOverflow(node, axis);
    setProbed((previous) => (previous === next ? previous : next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, node]);
  if (!onContact) return { truncated: observed, onPointerEnter: undefined };
  return {
    truncated: probed,
    onPointerEnter: (event) => {
      // A touch "enter" is a tap; on a no-hover device the eager path is in charge anyway.
      if (event.pointerType === "touch" || paused || !node) return;
      const next = measureOverflow(node, axis);
      if (next !== probed) setProbed(next);
    },
  };
}

/**
 * Compose two event handlers so neither clobbers the other (internal handler runs
 * first; the consumer's runs after, unless the internal one calls
 * `preventDefault()`). Used to layer the touch-toggle's `onClick`/`onKeyDown`/
 * `onBlur` on top of whatever the consumer passed through `...props`.
 */
function composeHandlers<E extends React.SyntheticEvent>(
  internal: ((event: E) => void) | undefined,
  external: ((event: E) => void) | undefined,
) {
  if (!internal) return external;
  if (!external) return internal;
  return (event: E) => {
    internal(event);
    if (!event.defaultPrevented) external(event);
  };
}

/** Something a person types into: an input, a text area or an editable region. */
function isEditor(node: EventTarget | null): boolean {
  return (
    node instanceof HTMLElement &&
    (node.isContentEditable || node.matches("input, textarea, select"))
  );
}

/**
 * Whether an editor inside the element has focus, for its own focus and blur events. No tooltip
 * opens over something being edited.
 */
function useEditingInside() {
  const [editing, setEditing] = React.useState(false);
  const root = React.useRef<HTMLElement | null>(null);
  // An editor removed while focused (Enter or Escape closing it) sends no blur, and a child that
  // closes its own editor doesn't render this part again: while editing, every change inside is
  // checked.
  React.useLayoutEffect(() => {
    const node = root.current;
    if (!editing || !node) return;
    const check = () => {
      const active = document.activeElement;
      if (!node.contains(active) || !isEditor(active)) setEditing(false);
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(node, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [editing]);
  const onFocus = (event: React.FocusEvent<HTMLElement>) => {
    root.current = event.currentTarget;
    setEditing(isEditor(event.target));
  };
  const onBlur = (event: React.FocusEvent<HTMLElement>) =>
    setEditing(
      event.currentTarget.contains(event.relatedTarget as Node | null) &&
        isEditor(event.relatedTarget),
    );
  return { editing, onFocus, onBlur };
}

/**
 * Internal: the DOM attributes/handlers that turn truncated text into a tap-to-toggle
 * disclosure on devices that can't hover. Base UI's `Tooltip` is hover/focus-only
 * (verified against its upstream source — it has no touch trigger), so a truncated
 * string would otherwise be permanently unreadable on touch. When `active` (the text
 * is actually truncated AND the device can't hover), a tap toggles `expanded`; a
 * second tap, Escape, or blur re-clamps. Hover-capable devices get `{}` back — the
 * existing Tooltip-only behavior (including the focus-triggered tooltip for keyboard
 * users) is untouched.
 */
function getTouchToggleProps(
  active: boolean,
  expanded: boolean,
  setExpanded: React.Dispatch<React.SetStateAction<boolean>>,
): Pick<
  React.HTMLAttributes<HTMLElement>,
  "role" | "aria-expanded" | "onClick" | "onKeyDown" | "onBlur"
> {
  if (!active) return {};
  return {
    role: "button",
    "aria-expanded": expanded,
    // What is typed or tapped in an editor inside is the editor's.
    onClick: (event) => {
      if (!isEditor(event.target)) setExpanded((value) => !value);
    },
    onKeyDown: (event) => {
      if (isEditor(event.target)) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setExpanded((value) => !value);
      } else if (event.key === "Escape") {
        setExpanded(false);
      }
    },
    onBlur: () => setExpanded(false),
  };
}

/**
 * Where a middle cut keeps the tail from: an address keeps its domain, anything else its last
 * twelve characters (a file's extension and the end of its name).
 */
function tailStart(text: string): number {
  const at = text.lastIndexOf("@");
  return at > 0 ? at : Math.max(Math.ceil(text.length / 2), text.length - 12);
}

/** Props accepted by `TruncatedText`. */
export interface TruncatedTextProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /**
   * Number of lines to show before truncating with an ellipsis. `1` truncates
   * to a single line (`truncate`); `>1` clamps to that many lines
   * (`line-clamp-N`, supported up to 6).
   * @default 1, or what a `TextLinesProvider` around it gives
   */
  lines?: number;
  /**
   * The text to display. Truncated to `lines` and, when actually overflowing,
   * surfaced in full via a Tooltip on hover/focus. On devices that can't hover
   * (`(hover: none)`, e.g. touch phones/tablets) the same overflow instead makes
   * the element a tap-to-toggle disclosure — see the component doc.
   */
  children: React.ReactNode;
  /**
   * Which side of the text to place the overflow Tooltip on.
   * @default 'top'
   */
  tooltipSide?: "top" | "right" | "bottom" | "left";
  /**
   * Where the ellipsis falls. `middle` keeps both ends of an address or a file name
   * ("ma…@aster.in"); it takes a string on one line, and anything else cuts at the end.
   * @default "end"
   */
  position?: "end" | "middle";
  /**
   * The element to render. Single-line truncation needs a block-level box, so
   * `p` / `div` are also offered alongside the default inline `span`.
   * @default 'span'
   */
  as?: "span" | "p" | "div";
  /**
   * Whether clipped text becomes a tab stop so keyboard users can open the
   * overflow Tooltip. Defaults to `true` standalone and to whatever a
   * `TruncationFocusProvider` sets — `false` under a grid or list host, whose
   * roving focus already owns cell reachability (decision D9).
   *
   * Turning it off never hides content: CSS truncation is invisible to a screen
   * reader, which still reads the full string. On a device that cannot hover the
   * element stays focusable regardless, because the tap-to-toggle disclosure is
   * then the only way to read the text at all.

   * @default undefined
   */
  focusable?: boolean;
}

/**
 * `TruncatedText` — truncate text to a single line or `N` lines with an
 * ellipsis, and reveal the full text **only when it actually overflows**.
 * Overflow is measured with a `ResizeObserver`, so the disclosure engages
 * exactly when the text is clipped and stays away otherwise.
 *
 * On hover-capable devices, the full text is surfaced in a Tooltip on
 * hover/focus. Base UI's `Tooltip` is hover/focus-only — it has no touch
 * trigger — so on devices that can't hover (`(hover: none)`, e.g. touch
 * phones/tablets) the element instead becomes a tap-to-toggle disclosure: a
 * tap expands the text in place (wrapping instead of clamping), and a second
 * tap, Escape, or blur re-clamps it. Keyboard focus keeps opening the Tooltip
 * exactly as before on every device — the touch fallback only changes what a
 * *tap* does.
 *
 * Purely presentational: it renders the text and, when clipped, the
 * disclosure — nothing else. Width is controlled by the parent (e.g. a
 * constrained cell or a `max-w-*` wrapper); this component only applies the
 * truncation utility.
 *
 * @example
 * // Single-line truncation inside a constrained box
 * <div className="max-w-48">
 *   <TruncatedText>{longTitle}</TruncatedText>
 * </div>
 *
 * // Multi-line (clamp to 2 lines)
 * <TruncatedText lines={2}>{longDescription}</TruncatedText>
 *
 * // An address that keeps both ends
 * <TruncatedText position="middle">{email}</TruncatedText>
 */
export function TruncatedText({
  lines: linesProp,
  tooltipSide = "top",
  position = "end",
  as: Component = "span",
  focusable,
  className,
  children,
  ref,
  ...props
}: TruncatedTextProps) {
  const ambientLines = React.useContext(TextLinesContext);
  const lines = linesProp ?? ambientLines ?? 1;
  // Track the measured node as STATE (not a ref) so the effect re-runs when the element
  // remounts — e.g. when overflow flips it from a bare element into <TooltipTrigger render=>,
  // React mounts a fresh node; a deps-gated ref effect would keep observing the detached one.
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const noHover = usePrefersNoHover();
  const isFocusable = useTruncationFocusable(focusable);

  // Compose the internal measurement callback ref with the consumer's `ref` so BOTH
  // observe the same rendered element: `setNode` drives the overflow ResizeObserver while
  // the forwarded ref reaches the consumer. Re-created only when the consumer ref changes.
  // A middle cut is measured on its head, the part that gives way first.
  const middle =
    position === "middle" &&
    lines === 1 &&
    !expanded &&
    typeof children === "string"
      ? tailStart(children)
      : 0;
  const cutInMiddle = middle > 0;
  const setMergedRef = React.useMemo(
    () => (cutInMiddle ? ref : mergeRefs(setNode, ref)),
    [ref, cutInMiddle],
  );

  // Detect whether the text is *actually* clipped (shared measurement — see `useOverflow`):
  // single-line compares scroll/client width, multi-line compares height. Re-measured on
  // mount/remount, on content change, and on every resize. Measurement is PAUSED while
  // `expanded` — expanding removes the clamp, which would otherwise flip this to `false`
  // and immediately re-collapse the disclosure it just opened.
  // A host-owned, hover-capable cell measures on contact instead (see `useTruncation`); a
  // consumer-given `tabIndex` makes it a tab stop, which needs the live answer.
  const truncation = useTruncation(node, {
    axis: lines > 1 ? "block" : "inline",
    paused: expanded,
    content: children,
    onContact: !isFocusable && !noHover && props.tabIndex === undefined,
  });
  const isTruncated = truncation.truncated;
  const editing = useEditingInside();
  // No disclosure (a `role="button"`) around an editor in use.
  const touchToggleActive =
    isTruncated && noHover && !editing.editing && ambientLines === null;
  const touchToggleProps = getTouchToggleProps(
    touchToggleActive,
    expanded,
    setExpanded,
  );

  const text = (
    <Component
      ref={setMergedRef as React.Ref<never>}
      data-slot="truncated-text"
      data-lines={lines}
      // When clipped, the element becomes the Tooltip trigger (hover-capable devices) — it
      // takes focus so keyboard users can reveal the full text (register P0-04; same pattern
      // as RelativeTime), UNLESS a host with its own roving focus turned that off (D9).
      // `touchToggleActive` overrides the opt-out: on a no-hover device the tap-toggle is the
      // only disclosure there is, and a `role="button"` must be reachable.
      tabIndex={
        isTruncated && (isFocusable || touchToggleActive) ? 0 : undefined
      }
      role={touchToggleProps.role}
      aria-expanded={touchToggleProps["aria-expanded"]}
      className={cn(
        expanded
          ? "block break-words whitespace-normal"
          : lines > 1
            ? (LINE_CLAMP[lines] ?? "line-clamp-6")
            : // Vertical padding centres the line inside the 24px floor (no-op once a line is 24px+),
              // so the text shares a centre with neighbouring 20px rows such as breadcrumb links.
              // In a `PropertyValue` one line wraps instead: a record's Details never cut a value.
              cutInMiddle
              ? "inline-flex max-w-full min-w-0 items-center"
              : "block truncate py-[max(0px,calc((1.5rem-1lh)/2))] in-data-[slot=property-value]:wrap-break-word in-data-[slot=property-value]:whitespace-normal",
        !expanded && !cutInMiddle && HEADING_END,
        // A pseudo-element cannot extend beyond the `overflow-hidden` required
        // by `truncate`, so the focusable single-line box itself owns the 24px
        // target floor. Multiline clamps naturally exceed this minimum.
        "min-h-6",
        className,
      )}
      {...props}
      onClick={composeHandlers(touchToggleProps.onClick, props.onClick)}
      onKeyDown={composeHandlers(touchToggleProps.onKeyDown, props.onKeyDown)}
      onFocus={composeHandlers(editing.onFocus, props.onFocus)}
      onBlur={composeHandlers(
        composeHandlers(editing.onBlur, touchToggleProps.onBlur),
        props.onBlur,
      )}
      onPointerEnter={composeHandlers(
        truncation.onPointerEnter,
        props.onPointerEnter,
      )}
    >
      {cutInMiddle && typeof children === "string" ? (
        <>
          {/* One string for assistive technology; the two parts are only its picture. */}
          <span className="sr-only">{children}</span>
          <span
            ref={setNode as React.Ref<never>}
            aria-hidden
            className="min-w-[3ch] shrink-9999 truncate whitespace-pre"
          >
            {children.slice(0, middle)}
          </span>
          <span aria-hidden className="min-w-0 shrink truncate whitespace-pre">
            {children.slice(middle)}
          </span>
        </>
      ) : (
        children
      )}
    </Component>
  );

  // Plain text, clipped or not, costs no Tooltip (a grid mounts hundreds per scroll tick): the
  // wrapper comes with the cut. Anything richer (a title renamed in place, say) keeps the
  // wrapper always, so turning clipped (or back) changes props only: the element and its
  // children stay mounted, and an editor inside keeps its draft and focus. The tooltip is
  // disabled while nothing is cut, and while something inside is being edited.
  const plain = typeof children === "string" || typeof children === "number";
  if (plain && !isTruncated) return text;
  // Kept on no-hover devices too — it's what wires up the focus-triggered tooltip for keyboard
  // users (unaffected by touch). On a device that can't hover, the tooltip simply never opens
  // from a tap (Base UI only opens on pointerenter/focus); the tap instead drives the
  // `touchToggleProps` attributes/handlers above, which are additive and never remove it.
  const tip = isTruncated && !editing.editing;
  return (
    <Tooltip disabled={!tip}>
      <TooltipTrigger render={text} />
      {tip ? (
        <TooltipContent side={tooltipSide} className="max-w-xs break-words">
          {children}
        </TooltipContent>
      ) : null}
    </Tooltip>
  );
}

/** Props accepted by `IconText`. */
export interface IconTextProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * Leading icon — render an `Icon`/lucide element (kept at its intrinsic size,
   * never shrunk). Tinted with `text-muted-foreground` to sit quietly beside the
   * label; pass your own color via the icon if you need emphasis.
   */
  icon: React.ReactNode;
  /** The label text; truncated and surfaced in full via Tooltip when it overflows. */
  text: string;
  /** Optional trailing element (badge, count, kbd…), pinned and never truncated.
   * @default undefined
   */
  trailing?: React.ReactNode;
  /**
   * Which side to place the overflow Tooltip on.
   * @default 'top'
   */
  tooltipSide?: "top" | "right" | "bottom" | "left";
  /**
   * Whether a clipped row becomes a tab stop. Same contract as
   * `TruncatedText.focusable` — see that prop.

   * @default undefined
   */
  focusable?: boolean;
}

/**
 * `IconText` — an icon + truncating label + optional trailing slot on one line.
 * The icon and trailing slot stay fixed (`shrink-0`); only the label truncates.
 * On hover-capable devices, the full label is revealed in a Tooltip (wrapping
 * the whole row) when it actually overflows; on devices that can't hover, the
 * row becomes a tap-to-toggle disclosure instead (see `TruncatedText` for the
 * full rationale — same touch fallback, same shared measurement). The common
 * shape for sidebar items, file rows, and nav labels.
 *
 * @example
 * <IconText icon={<Icon as={FileText} />} text={fileName} trailing={<Badge>New</Badge>} tooltipSide="right" />
 */
export function IconText({
  icon,
  text,
  trailing,
  tooltipSide = "top",
  focusable,
  className,
  ref,
  ...props
}: IconTextProps) {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const noHover = usePrefersNoHover();
  const isFocusable = useTruncationFocusable(focusable);
  // Paused while expanded — see `useOverflow`'s doc for why (removing the clamp would
  // otherwise flip `isTruncated` false and immediately re-collapse the disclosure). Measured on
  // contact when nothing at rest depends on it — see `useTruncation`.
  const truncation = useTruncation(node, {
    axis: "inline",
    paused: expanded,
    content: text,
    onContact: !isFocusable && !noHover && props.tabIndex === undefined,
  });
  const isTruncated = truncation.truncated;
  const tapIsHosts = React.useContext(TextLinesContext) !== null;
  const touchToggleActive = isTruncated && noHover && !tapIsHosts;
  const touchToggleProps = getTouchToggleProps(
    touchToggleActive,
    expanded,
    setExpanded,
  );
  // A clipped row becomes a real control — a Tooltip trigger, and on a no-hover device a
  // `role="button"` disclosure — so it has to meet the 24px pointer-target floor. A single
  // line of `text-sm` is 21px, so the row carries an invisible `::before` hit area
  // (`-inset-y-1`) exactly as `RelativeTime` does; unlike `TruncatedText`, whose focusable box
  // IS the `truncate`d (and therefore `overflow-hidden`) element, this row only wraps the
  // clipped span, so a pseudo-element can extend past it. Measured: 206.00x21.00 -> 206.00x29.00.
  const isInteractive = isTruncated && (isFocusable || touchToggleActive);

  const row = (
    <div
      ref={ref}
      data-slot="icon-text"
      // When the label is clipped, the row becomes the Tooltip trigger (hover-capable
      // devices) — keyboard-focusable so the full text is reachable without a pointer
      // (register P0-04), unless a host turned that off (D9). See TruncatedText for why
      // `touchToggleActive` overrides the opt-out.
      tabIndex={isInteractive ? 0 : undefined}
      role={touchToggleProps.role}
      aria-expanded={touchToggleProps["aria-expanded"]}
      className={cn(
        "flex min-w-0 items-center gap-2",
        isInteractive &&
          "relative before:absolute before:inset-x-0 before:-inset-y-1",
        className,
      )}
      {...props}
      onClick={composeHandlers(touchToggleProps.onClick, props.onClick)}
      onKeyDown={composeHandlers(touchToggleProps.onKeyDown, props.onKeyDown)}
      onBlur={composeHandlers(touchToggleProps.onBlur, props.onBlur)}
      onPointerEnter={composeHandlers(
        truncation.onPointerEnter,
        props.onPointerEnter,
      )}
    >
      <span className="shrink-0 text-muted-foreground" aria-hidden="true">
        {icon}
      </span>
      <span
        ref={setNode as React.Ref<never>}
        data-slot="icon-text-label"
        className={cn(
          "min-w-0",
          expanded ? "break-words whitespace-normal" : "truncate",
        )}
      >
        {text}
      </span>
      {trailing != null && <span className="shrink-0">{trailing}</span>}
    </div>
  );

  if (!isTruncated) return row;

  // See `TruncatedText` — the Tooltip wrapper stays mounted for keyboard/focus even on
  // no-hover devices; `touchToggleActive` only adds the tap-toggle attributes/handlers.
  return (
    <Tooltip>
      <TooltipTrigger render={row} />
      <TooltipContent side={tooltipSide} className="max-w-xs break-words">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

/** Props accepted by `TableCellText`. */
export interface TableCellTextProps {
  /** The cell text; truncated and surfaced in full via Tooltip when it overflows. */
  text: string;
  /**
   * Cell width (match the column header), e.g. `"200px"`. Constrains the box so
   * truncation engages within the column.

   * @default undefined
   */
  width?: string;
  /**
   * Lines before clamping. `1` truncates to a single line; `>1` clamps.
   * @default 1
   */
  lines?: number;
  /**
   * Render in the monospace family at the cell size (`text-sm`) — for IDs, paths, and other
   * fixed-width values.
   * @default false
   */
  mono?: boolean;
  /**
   * Whether a clipped cell becomes a tab stop. Same contract as
   * `TruncatedText.focusable`; under a grid or list host the ambient default is
   * already `false`.

   * @default undefined
   */
  focusable?: boolean;
  /** Extra classes for the text box.
   * @default undefined
   */
  className?: string;
}

/**
 * `TableCellText` — `TruncatedText` tuned for table cells: a `width` that matches
 * the column header so truncation engages predictably, plus an optional
 * monospace mode for IDs/paths. Reuses `TruncatedText`'s overflow measurement and
 * tooltip — no separate logic.
 *
 * @example
 * <TableCell><TableCellText text={space.name} width="200px" /></TableCell>
 * <TableCell><TableCellText text={space.id} mono /></TableCell>
 */
export function TableCellText({
  text,
  width,
  lines = 1,
  mono = false,
  focusable,
  className,
}: TableCellTextProps) {
  // `width` is a runtime consumer value (e.g. `"200px"`), not a token. It's passed as a CSS custom
  // property (`--cell-w`) and consumed by an arbitrary-value class — so the inline style sets ONLY a
  // `--*` variable, never a direct visual property (contract-clean per §7.1). Set only when provided.
  return (
    <TruncatedText
      lines={lines}
      focusable={focusable}
      data-slot="table-cell-text"
      className={cn(
        width && "max-w-[var(--cell-w)]",
        // DS-74: the mono face at the cell's own size — `text-sm`, not a step down.
        mono && "font-mono text-sm",
        className,
      )}
      style={
        width ? ({ ["--cell-w"]: width } as React.CSSProperties) : undefined
      }
    >
      {text}
    </TruncatedText>
  );
}
