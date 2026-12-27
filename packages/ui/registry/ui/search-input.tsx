// @vegastack search-input@0.212.0 sha256-GH0flBTb4t1icWqpqAVR+HTtoLLN9BG99LzSb4aem3c=

"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn, mergeRefs, TIMINGS } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

/** Props for the token-safe {@link SearchInput}. */
export interface SearchInputProps extends Omit<
  React.ComponentPropsWithRef<"input">,
  "defaultValue" | "size" | "type" | "value"
> {
  /** The controlled search value. @default undefined */
  value?: string;
  /** The initial value when the search field is uncontrolled. @default '' */
  defaultValue?: string;
  /** Called with the next value after typing or clearing. @default undefined */
  onValueChange?: (value: string) => void;
  /**
   * Called with the SETTLED value: after `debounceMs` of quiet, and at once on
   * Enter and on clear. The field itself stays instant — `onValueChange` still
   * fires on every keystroke. Use this one to send the query.
   * @default undefined
   */
  onValueCommitted?: (value: string) => void;
  /**
   * Quiet time after the last keystroke before `onValueCommitted` fires.
   * @default TIMINGS.searchDebounceMs (300)
   */
  debounceMs?: number;
  /** Accessible name for the clear action. @default 'Clear search' */
  clearLabel?: string;
  /** Accessible name of the × in an open, empty `collapsible` field. @default 'Close search' */
  closeLabel?: string;
  /** Slot name applied to the InputGroup root. @default 'search-input' */
  "data-slot"?: string;
  /**
   * Fold to a Search icon button while empty and unfocused. Pressing the button opens the field
   * with focus in it; the field stays open while it holds a query, and folds back once it is empty
   * and focus leaves it, on Escape or with its × (focus returns to the button). The button's name is the
   * field's `aria-label` (or its `placeholder`).
   * @default false
   */
  collapsible?: boolean;
  /**
   * Called when a `collapsible` field opens or folds — a toolbar lays the open field over its
   * neighbours.
   * @default undefined
   */
  onExpandedChange?: (expanded: boolean) => void;
  /**
   * Work on the query is under way (a question being answered): a spinner before the ×, and the
   * field says it is busy. The field stays editable.
   * @default false
   */
  pending?: boolean;
  /**
   * `lg`: the page's own search, at its top (a search page): 48px, a capsule, the text at 16px.
   * `default` is the field of a list or a panel.
   * @default "default"
   */
  size?: "default" | "lg";
}

/** How long after a press ends a field waits for its click: a tap's comes a little later. */
const CLICK_WAIT = 350;

/**
 * Search field with a consistent, token-colored clear action.
 *
 * `className` styles the InputGroup root. The forwarded ref targets the native
 * search input so labels, forms, selection, and focus keep their native boundary.
 *
 * @example
 * ```tsx
 * <SearchInput
 *   value={query}
 *   onValueChange={setQuery}
 *   aria-label="Search projects"
 * />
 * ```
 */
function SearchInput({
  value,
  defaultValue = "",
  onValueChange,
  onValueCommitted,
  debounceMs = TIMINGS.searchDebounceMs,
  clearLabel = "Clear search",
  closeLabel = "Close search",
  className,
  disabled,
  readOnly,
  onChange,
  onKeyDown,
  ref,
  "data-slot": dataSlot = "search-input",
  collapsible = false,
  onExpandedChange,
  pending = false,
  size = "default",
  ...props
}: SearchInputProps) {
  const controlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState(defaultValue);
  const [input, setInput] = React.useState<HTMLInputElement | null>(null);
  const currentValue = controlled ? value : uncontrolledValue;
  const canClear = currentValue.length > 0 && !disabled && !readOnly;
  // Folded behind a button, the empty field can be closed again without a key (a phone has none).
  const canClose = collapsible && currentValue === "";

  const inputNode = React.useRef<HTMLInputElement | null>(null);
  const setInputRef = React.useMemo(
    () => mergeRefs(setInput, inputNode, ref),
    [ref],
  );

  // Collapsible: a Search button until pressed, then the field; open while it holds a query.
  const [expandedState, setExpandedState] = React.useState(false);
  const open = !collapsible || expandedState || currentValue !== "";
  const toggleButton = React.useRef<HTMLButtonElement | null>(null);
  const focusAfter = React.useRef<"field" | "button" | null>(null);
  const expandedReport = React.useRef(onExpandedChange);
  React.useLayoutEffect(() => {
    expandedReport.current = onExpandedChange;
  });
  const reportedOpen = React.useRef(open);
  React.useEffect(() => {
    if (reportedOpen.current !== open) {
      reportedOpen.current = open;
      if (collapsible) expandedReport.current?.(open);
    }
    const target = focusAfter.current;
    if (target == null) return;
    focusAfter.current = null;
    if (target === "field") inputNode.current?.focus();
    else toggleButton.current?.focus();
  }, [open, collapsible]);

  // Folding moves what stands beside the field. When a press took the focus, that must wait for the
  // press's click, or the pressed button is gone from under the pointer before it is released and
  // hears nothing. A key takes focus with no press, so Tab folds the field at once.
  const pressing = React.useRef(false);
  const leaving = React.useRef(false);
  React.useEffect(() => {
    if (!collapsible || !open) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      pressing.current = false;
      if (!leaving.current) return;
      leaving.current = false;
      setExpandedState(false);
    };
    const after = (wait: number) => () => {
      clearTimeout(timer);
      timer = setTimeout(settle, wait);
    };
    const onDown = () => {
      clearTimeout(timer);
      pressing.current = true;
    };
    // After every handler of the click; and for a press that never clicks (dragged off, a scroll).
    const onClick = after(0);
    const onEnd = after(CLICK_WAIT);
    const onKey = () => {
      clearTimeout(timer);
      settle();
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onEnd, true);
    window.addEventListener("pointercancel", onEnd, true);
    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      clearTimeout(timer);
      settle();
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onEnd, true);
      window.removeEventListener("pointercancel", onEnd, true);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [collapsible, open]);

  React.useEffect(() => {
    const form = input?.form;
    if (controlled || form == null) return;

    let resetTimer: ReturnType<typeof setTimeout> | undefined;
    const handleReset = () => {
      resetTimer = setTimeout(() => setUncontrolledValue(defaultValue));
    };
    form.addEventListener("reset", handleReset);
    return () => {
      form.removeEventListener("reset", handleReset);
      if (resetTimer !== undefined) clearTimeout(resetTimer);
    };
  }, [controlled, defaultValue, input]);

  // The settled-value channel: one pending timer, flushed by Enter and clear.
  const commitRef = React.useRef(onValueCommitted);
  React.useLayoutEffect(() => {
    commitRef.current = onValueCommitted;
  });
  const commitTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingValue = React.useRef("");
  const cancelCommit = React.useCallback(() => {
    if (commitTimer.current != null) {
      clearTimeout(commitTimer.current);
      commitTimer.current = null;
    }
  }, []);
  const commitNow = React.useCallback(
    (nextValue: string) => {
      cancelCommit();
      commitRef.current?.(nextValue);
    },
    [cancelCommit],
  );
  const scheduleCommit = React.useCallback(
    (nextValue: string) => {
      if (commitRef.current == null) return;
      cancelCommit();
      pendingValue.current = nextValue;
      commitTimer.current = setTimeout(() => {
        commitTimer.current = null;
        commitRef.current?.(nextValue);
      }, debounceMs);
    },
    [cancelCommit, debounceMs],
  );
  React.useEffect(() => cancelCommit, [cancelCommit]);
  // A value set from outside (a host's "Clear filters") replaces what was typed, so the typed
  // value's pending commit is dropped rather than settling the old query afterwards.
  React.useEffect(() => {
    if (currentValue !== pendingValue.current) cancelCommit();
  }, [currentValue, cancelCommit]);

  const updateValue = React.useCallback(
    (nextValue: string) => {
      if (!controlled) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue);
    },
    [controlled, onValueChange],
  );

  const clear = React.useCallback(() => {
    if (!canClear) return;
    updateValue("");
    commitNow("");
    input?.focus();
  }, [canClear, commitNow, input, updateValue]);

  const close = () => {
    focusAfter.current = "button";
    setExpandedState(false);
  };

  if (!open)
    return (
      <Button
        ref={toggleButton}
        variant="ghost"
        size="icon"
        data-slot={`${dataSlot}-toggle`}
        aria-label={props["aria-label"] ?? props.placeholder ?? "Search"}
        disabled={disabled}
        className="shrink-0 text-muted-foreground"
        onClick={() => {
          focusAfter.current = "field";
          setExpandedState(true);
        }}
      >
        <Search aria-hidden />
      </Button>
    );

  return (
    <InputGroup
      shape={size === "lg" ? "pill" : undefined}
      className={cn(
        size === "lg" &&
          "h-12 px-2 [&>[data-align=inline-start]_svg:not([class*='size-'])]:size-4.5",
        className,
      )}
      data-size={size}
      data-slot={dataSlot}
      data-collapsible={collapsible ? "" : undefined}
      data-pending={pending ? "" : undefined}
      aria-busy={pending || undefined}
      // A field reopened by its query is held open by its focus from here on: clearing it leaves the
      // person in it, not on nothing.
      onFocus={
        collapsible
          ? () => {
              leaving.current = false;
              setExpandedState(true);
            }
          : undefined
      }
      onBlur={
        collapsible
          ? (event: React.FocusEvent<HTMLDivElement>) => {
              // Focus moving between the field and its clear button keeps it open; leaving the
              // group with the field empty folds it.
              if (
                event.relatedTarget instanceof Node &&
                event.currentTarget.contains(event.relatedTarget)
              )
                return;
              if (pressing.current) leaving.current = true;
              else setExpandedState(false);
            }
          : undefined
      }
    >
      <InputGroupAddon align="inline-start" aria-hidden="true">
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        {...props}
        ref={setInputRef}
        type="search"
        value={currentValue}
        disabled={disabled}
        readOnly={readOnly}
        // A placeholder longer than the field ends in "…" rather than a cut glyph.
        className={cn(
          "text-ellipsis [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
          size === "lg" && "text-base",
        )}
        onChange={(event) => {
          updateValue(event.currentTarget.value);
          scheduleCommit(event.currentTarget.value);
          onChange?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            !event.defaultPrevented &&
            event.key === "Enter" &&
            !event.nativeEvent.isComposing &&
            event.keyCode !== 229 &&
            onValueCommitted != null
          ) {
            commitNow(event.currentTarget.value);
          }
          if (!event.defaultPrevented && event.key === "Escape" && canClear) {
            event.preventDefault();
            clear();
          } else if (
            collapsible &&
            !event.defaultPrevented &&
            event.key === "Escape" &&
            event.currentTarget.value === ""
          ) {
            // Escape on an empty collapsible field folds it, focus back on the button.
            event.preventDefault();
            close();
          }
        }}
      />
      {pending ? (
        <InputGroupAddon align="inline-end" className="pe-0">
          <Spinner
            data-slot="search-input-pending"
            className="size-3.5 text-muted-foreground"
          />
        </InputGroupAddon>
      ) : null}
      {canClear || canClose ? (
        // Upstream's inline-end addon pulls a button toward the edge with `me-[-0.3rem]`, so the
        // addon's box ends ~4px OUTSIDE the group: a SearchInput filling a narrow container (a
        // toolbar at 320px) overflowed it by exactly that much. Zero the margin and take the
        // same distance out of the padding (`pe-2` − 0.3rem ≈ `pe-1`), so the clear button sits
        // where it did and the box stays inside — `number-field`'s stepper slot does the same.
        <InputGroupAddon align="inline-end" className="pe-1 has-[>button]:me-0">
          <InputGroupButton
            data-slot={canClear ? "search-input-clear" : "search-input-close"}
            size="icon-xs"
            // 44px on touch: the group's button brings a 32px one's hit area.
            className="pointer-coarse:after:-inset-2.75"
            aria-label={canClear ? clearLabel : closeLabel}
            // Tab or Escape leaves an empty field: its × is for a pointer.
            tabIndex={canClear ? undefined : -1}
            onClick={canClear ? clear : close}
          >
            <X aria-hidden="true" />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}

export { SearchInput };
