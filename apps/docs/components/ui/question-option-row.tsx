// @vegastack question-option-row@0.205.10 sha256-p0CTRrxDj3tAhltlObQkTghA7IBe2zqoDTLRZd9o0YA=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";

/** Props accepted by `QuestionOptionRow`. */
export interface QuestionOptionRowProps extends Omit<
  React.ComponentProps<typeof Button>,
  "onSelect" | "children" | "variant" | "size" | "shape" | "loading"
> {
  /**
   * The row's place in its question, from 0: on the web, the number key `index + 1` (1–9) picks
   * it. Give it only to the rows of the one question that takes keys on screen; leave it out and
   * no key picks the row. @default undefined
   */
  index?: number;
  /** Picked: the accent hairline and tint stay. @default false */
  selected?: boolean;
  /** Picks the row: a click, Enter or Space, or its number key. */
  onSelect: () => void;
  /** The option's words. */
  children: React.ReactNode;
}

/** True when a key press is typing into a field, where a digit is a digit. */
function typing(event: KeyboardEvent) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, [contenteditable='true']") !== null
  );
}

/**
 * `QuestionOptionRow` — one answer to a question, as a full-width row: 48px on the web, the
 * option's words at the start, a hairline round it. Hover and focus tint it in the `unread` blue
 * with an accent hairline; picked, it keeps them. On the web its number key (`index + 1`) picks
 * it. One part for the check-in's options, agent questions (`QuestionCard`) and Inbox answers: a
 * question lays its rows in a `role="radiogroup"` (or `group` for several answers).
 *
 * @example
 * <div role="radiogroup" aria-label="How does today look?" className="grid gap-1.5">
 *   {options.map((option, index) => (
 *     <QuestionOptionRow key={option} index={index} selected={picked === option}
 *       onSelect={() => pick(option)}>
 *       {option}
 *     </QuestionOptionRow>
 *   ))}
 * </div>
 */
export function QuestionOptionRow({
  index,
  selected = false,
  onSelect,
  disabled = false,
  role = "radio",
  className,
  children,
  onClick,
  ...props
}: QuestionOptionRowProps) {
  const key =
    index !== undefined && index >= 0 && index < 9
      ? String(index + 1)
      : undefined;
  // The latest pick, read by the key listener without re-subscribing on every render.
  const select = React.useRef(onSelect);
  React.useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);
  React.useEffect(() => {
    if (!key || disabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== key ||
        event.defaultPrevented ||
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing ||
        typing(event)
      )
        return;
      event.preventDefault();
      select.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [key, disabled]);
  return (
    <Button
      variant="ghost"
      role={role}
      aria-checked={
        role === "radio" || role === "checkbox" ? selected : undefined
      }
      aria-keyshortcuts={key}
      data-slot="question-option-row"
      data-index={index}
      data-selected={selected ? "" : undefined}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onSelect();
      }}
      className={cn(
        "h-auto min-h-12 w-full min-w-0 justify-start corner-scope rounded-(--corner-inner) [--corner-outer:var(--corner-bubble)] [--inset:calc(var(--spacing)*1.5)] border-thread-hairline px-4 py-2.5 text-start text-base font-normal whitespace-normal text-foreground",
        "hover:border-unread/55 hover:bg-unread/6",
        "data-selected:border-unread/55 data-selected:bg-unread/10",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 text-pretty">{children}</span>
    </Button>
  );
}
