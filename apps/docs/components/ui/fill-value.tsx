// @vegastack fill-value@0.205.10 sha256-2J+56TCnK6DtNovI44xhUpSf7HLAz6mLEcjjUXTTG9g=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { CircleAlert, Lock } from "lucide-react";
import { underlineClass } from "@/components/ui/underline";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---
`FillValue` is a field's value drawn by who decided it (smart-input.md › Fields that fill
themselves): smart input and sure (dotted), unsure (amber, "Check this"), you (plain with a lock:
never decided again), nothing fits (the muted placeholder), or a plain value with no smart input
at all (`plain`, or `aiOff`). One surface: the same field you would fill by hand. `FillControl` puts
the same marks on a picker that draws its own value.

Why a value shows is a tooltip that opens however the value is reached (`FillReason`): the pointer over
it, the keyboard on its control, or a finger. A finger holds a control, whose tap still does what it
does; a value on its own takes the tap.
--- */

/** Who filled a field: sure, check, set (you), empty, or plain (no smart input). */
export type Fill = "sure" | "check" | "set" | "empty" | "plain";

/**
 * What a part reads of a smart input suggestion (structurally, so any picker can take one): its
 * band, whether it's in the field already, its label and its workspace fact.
 */
export type SuggestionMark = {
  key: string;
  label: string;
  band: "sure" | "check";
  reason: string | null;
  inField: boolean;
};

/**
 * The fill a suggestion puts on its field: its band when it is in the field, else none.
 *
 * @example
 * <FillValue fill={fillOf(suggestion)}>{assignee.name}</FillValue>
 */
export function fillOf(
  suggestion: SuggestionMark | null | undefined,
): Fill | undefined {
  return suggestion?.inField ? suggestion.band : undefined;
}

/** What takes the keyboard and the press around a value, or inside a wrapped picker. */
const CONTROL =
  'button, a[href], input:not([type="hidden"]), textarea, [role="button"], [role="combobox"], [role="radio"], [role="checkbox"], [role="switch"], [role="option"], [role^="menuitem"], [role="tab"], [role="treeitem"], summary';
const HOLD_MS = 500;
/** A finger that moves this far is scrolling, not holding. */
const HOLD_SLOP_PX = 10;

/** Props accepted by `FillReason`. */
export interface FillReasonProps {
  /** The words of the tooltip; `null` for none, with `children` kept mounted. */
  why: string | null;
  /**
   * What `children` is: a `value`, which its button around it (or itself, alone) opens the tooltip
   * for, or a `control`: the button itself, or a wrapper around one.
   * @default "value"
   */
  around?: "value" | "control";
  /** One element, the tooltip's trigger. */
  children: React.ReactElement;
}

/**
 * `FillReason` — why a value shows, in a tooltip for the pointer, the keyboard and touch, and as the
 * control's description for assistive technology. `FillValue`, `FillControl` and `DecisionLine` draw
 * it; use it for a value you draw yourself.
 *
 * @example
 * <FillReason why="Priya owns Halo Hotels"><span>Priya Nair</span></FillReason>
 */
export function FillReason({
  why,
  around = "value",
  children,
}: FillReasonProps) {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [open, setOpen] = React.useState(false);
  // No control around the value: it is its own tab stop, and a tap opens it.
  const [alone, setAlone] = React.useState(false);
  const openNow = React.useRef(open);
  openNow.current = open;
  // Opened by a finger: no pointer leaves it, so it stays until a press somewhere else.
  const byTouch = React.useRef(false);

  React.useLayoutEffect(() => {
    if (!node || why === null) return;
    const owner =
      around === "control"
        ? node
        : (node.parentElement?.closest<HTMLElement>(CONTROL) ?? null);
    setAlone(owner === null);
    const target = owner ?? node;
    const described =
      around === "control" && !node.matches(CONTROL)
        ? node.querySelector<HTMLElement>(CONTROL)
        : owner;
    const describe = described && !described.hasAttribute("aria-description");
    if (describe) described.setAttribute("aria-description", why);

    let timer: number | undefined;
    let from: { x: number; y: number; touch: boolean; open: boolean } | null =
      null;
    // The finger is still down on a control it opened the reason of: what follows is not a press.
    let held = false;
    const show = () => {
      byTouch.current = true;
      setOpen(true);
    };
    const hold = () => {
      clearTimeout(timer);
      timer = undefined;
      held = true;
      show();
    };
    const listen = new AbortController();
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      run: (event: HTMLElementEventMap[K]) => void,
    ) =>
      target.addEventListener(type, run, {
        capture: true,
        signal: listen.signal,
      });
    on("focusin", (event) => {
      if (!(event.target as Element).matches(":focus-visible")) return;
      byTouch.current = false;
      setOpen(true);
    });
    on("focusout", () => setOpen(false));
    on("pointerdown", (event) => {
      clearTimeout(timer);
      held = false;
      const touch = event.pointerType === "touch";
      from = {
        x: event.clientX,
        y: event.clientY,
        touch,
        open: openNow.current,
      };
      if (touch && owner) timer = window.setTimeout(hold, HOLD_MS);
    });
    on("pointermove", (event) => {
      if (
        from &&
        Math.hypot(event.clientX - from.x, event.clientY - from.y) >
          HOLD_SLOP_PX
      )
        clearTimeout(timer);
    });
    on("pointerup", () => clearTimeout(timer));
    on("pointercancel", () => clearTimeout(timer));
    const swallow = (event: Event) => {
      if (!held) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    on("mousedown", swallow);
    on("contextmenu", (event) => {
      // Android says a hold is one here, sometimes before the timer does.
      if (timer !== undefined && from?.touch) hold();
      swallow(event);
    });
    on("click", (event) => {
      // `detail` is 0 for a key's or an assistive technology's press: that one is meant.
      if (event.detail > 0) swallow(event);
      held = false;
      if (owner) return;
      if (from?.touch && from.open) setOpen(false);
      else if (from?.touch) show();
      else setOpen(true);
    });
    if (!owner)
      on("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        setOpen(!openNow.current);
      });
    return () => {
      clearTimeout(timer);
      listen.abort();
      if (describe) described.removeAttribute("aria-description");
    };
  }, [node, around, why]);

  React.useEffect(() => {
    if (!open || !node) return;
    const away = (event: PointerEvent) => {
      if (!node.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [open, node]);

  return (
    <Tooltip
      disabled={why === null}
      open={open}
      onOpenChange={(next, details) => {
        // A press on a value alone opens it, and a finger's has no pointer to leave with.
        if (
          !next &&
          ((alone && details.reason === "trigger-press") ||
            (byTouch.current && details.reason === "trigger-hover"))
        )
          return details.cancel();
        if (next) byTouch.current = false;
        setOpen(next);
      }}
    >
      <TooltipTrigger
        ref={setNode as React.Ref<HTMLButtonElement>}
        render={children}
        {...(alone
          ? {
              role: "button",
              tabIndex: 0,
              "aria-description": why ?? undefined,
            }
          : undefined)}
      />
      <TooltipContent
        // A `contents` wrapper has no box of its own: the picker in it has.
        anchor={() =>
          node && !node.getClientRects().length ? node.firstElementChild : node
        }
      >
        {why}
      </TooltipContent>
    </Tooltip>
  );
}

/** Props accepted by `FillControl`. */
export interface FillControlProps {
  /**
   * Who filled it: `sure` and `check` are marked, and the rest is the picker as it is.
   * @default undefined
   */
  fill?: Fill;
  /**
   * Why the value shows (a workspace fact). Never model prose.
   * @default "Filled from what you typed"
   */
  reason?: string | null;
  /** The picker: a control that draws its own value. */
  children: React.ReactNode;
  /** Extra classes on the wrapper, which draws no box. @default undefined */
  className?: string;
}

/**
 * `FillControl` — a picker that draws its own value (a `Select`, a `DatePicker`, a `PeoplePicker`),
 * marked by who filled it: the value dotted, or amber when it wants a check, with the reason in a
 * tooltip. It adds no box, so the picker keeps its place in the form.
 *
 * @example
 * <FillControl fill={fillOf(suggestion)} reason={suggestion?.reason}>
 *   <DatePicker value={due} onValueChange={setDue} />
 * </FillControl>
 */
export function FillControl({
  fill,
  reason,
  children,
  className,
}: FillControlProps) {
  // The wrapper stays when the mark goes: the person who just changed the value keeps their place in
  // the picker.
  const marked = fill === "sure" || fill === "check";
  return (
    <FillReason
      around="control"
      why={
        !marked
          ? null
          : fill === "check"
            ? checkThis(reason)
            : (reason ?? "Filled from what you typed")
      }
    >
      <span
        data-slot="fill-control"
        data-fill={marked ? fill : undefined}
        className={cn(
          "contents",
          marked &&
            "[&_:is(button,[data-slot$=trigger])_span:not([data-slot^=avatar])]:underline [&_:is(button,[data-slot$=trigger])_span:not([data-slot^=avatar])]:decoration-[1.5px] [&_:is(button,[data-slot$=trigger])_span:not([data-slot^=avatar])]:decoration-dotted [&_:is(button,[data-slot$=trigger])_span:not([data-slot^=avatar])]:underline-offset-[0.3em]",
          fill === "check" &&
            "[&_:is(button,[data-slot$=trigger])]:text-tag-orange-text [&_:is(button,[data-slot$=trigger])_span]:decoration-tag-orange",
          fill === "sure" &&
            "[&_:is(button,[data-slot$=trigger])_span]:decoration-foreground/45",
          className,
        )}
      >
        {children}
      </span>
    </FillReason>
  );
}

/** An unsure value's reason: "Check this", and the fact after it. */
function checkThis(reason?: string | null) {
  return reason ? `Check this · ${reason}` : "Check this";
}

/** Props accepted by `FillValue`. */
export interface FillValueProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** Who filled it. @default "plain" */
  fill?: Fill;
  /** The value. @default undefined */
  children?: React.ReactNode;
  /** Its picker is open (the underline's wash). @default false */
  open?: boolean;
  /** What an empty field shows. @default "None" */
  placeholder?: React.ReactNode;
  /** In a chip: the amber alert icon instead of "Check this". @default false */
  compact?: boolean;
  /** Smart input is off for this person: every value is plain. @default false */
  aiOff?: boolean;
  /**
   * Why the value shows (a workspace fact), in a tooltip: over the value, while the keyboard is on the
   * control it is in, and by touch. Never model prose.
   * @default undefined
   */
  reason?: string | null;
}

/**
 * `FillValue` — a field's value, by who decided it.
 *
 * @example
 * <FillValue fill="sure">Priya Nair</FillValue>
 *
 * @example
 * <FillValue fill="check" compact>Fri 25 Dec</FillValue>
 */
export function FillValue({
  fill = "plain",
  children,
  open = false,
  placeholder = "None",
  compact = false,
  aiOff = false,
  reason,
  className,
  ...props
}: FillValueProps) {
  const shown: Fill = aiOff && fill !== "empty" ? "plain" : fill;
  const slot = {
    "data-slot": "fill-value",
    "data-fill": shown,
    ...props,
  };
  if (shown === "empty")
    return (
      <span {...slot} className={cn("text-muted-foreground", className)}>
        {placeholder}
      </span>
    );
  if (shown === "plain")
    return (
      <span {...slot} className={cn("min-w-0 truncate", className)}>
        {children}
      </span>
    );
  const value = (
    <span className={cn("min-w-0 truncate", underlineClass(shown, open))}>
      {children}
    </span>
  );
  const why = shown === "check" ? checkThis(reason) : reason;
  return (
    <span
      {...slot}
      className={cn(
        "inline-flex min-w-0 flex-wrap items-center gap-x-1.5",
        className,
      )}
    >
      {why ? (
        <FillReason why={why}>
          <span className="inline-flex min-w-0 rounded-mark">{value}</span>
        </FillReason>
      ) : (
        value
      )}
      {shown === "set" ? (
        <Lock
          role="img"
          aria-label="You set this"
          className="size-3 shrink-0 text-muted-foreground/70"
        />
      ) : null}
      {shown === "check" ? (
        compact ? (
          <CircleAlert
            role="img"
            aria-label="Check this"
            className="size-3.5 shrink-0 text-tag-orange-text"
          />
        ) : (
          <span className="shrink-0 font-medium text-tag-orange-text">
            Check this
          </span>
        )
      ) : null}
    </span>
  );
}
