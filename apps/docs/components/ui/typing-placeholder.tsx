// @vegastack typing-placeholder@0.205.10 sha256-qUK6vwjd4xCqcyvNRSqStu9cBDACkJOdREz2s2dHKbA=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import { usePrefersReducedMotion } from "@/components/ui/use-media-query";

/* ---
`TypingPlaceholder` is a prompt's hint that types the person's own example asks, one after
another: each types in letter by letter, holds, then clears for the next (the design's
`TypingHint`, Home ds "placeholderExamples with a typing animation"). It starts on the first
example whole, so the server's first frame already reads; under reduced motion that first
example stays, still. No examples, nothing. `useTypingPlaceholder` is the same text as a string,
for a field's own `placeholder` (`ComposerInput`, `InputGroupInput`'s `typePlaceholder`).
--- */

/** A letter in, then a short hold on the whole ask, then quicker letters out. */
const TYPE_CHAR_MS = 42;
const HOLD_MS = 1800;
const CLEAR_CHAR_MS = 18;

/** A field's typing examples (`typePlaceholder={{ examples }}`). */
export interface TypingExamples {
  /** The asks to type, in order; it loops. Empty → no placeholder. */
  examples: readonly string[];
}

/** Options for `useTypingPlaceholder`. */
export interface UseTypingPlaceholderOptions {
  /**
   * Hold still on the whole current example: while the field has focus, so the hint never moves
   * under the caret. @default false
   */
  paused?: boolean;
}

/**
 * The examples as a placeholder string: typed in, held, cleared, the next one typed in. Starts on
 * the first example whole; reduced motion keeps the first example, still (MOT-5). `""` for no
 * examples.
 *
 * @example
 * const placeholder = useTypingPlaceholder(["Plan my day", "Draft the Halo follow-up"]);
 */
export function useTypingPlaceholder(
  examples: readonly string[],
  { paused = false }: UseTypingPlaceholderOptions = {},
): string {
  const reduced = usePrefersReducedMotion();
  const count = examples.length;
  // Which example, how many of its letters show, and whether they are clearing.
  const [at, setAt] = React.useState({
    index: 0,
    shown: examples[0]?.length ?? 0,
    clearing: false,
  });
  // A new set of examples starts over on its first, whole.
  const key = examples.join("\u0000");
  const [seen, setSeen] = React.useState(key);
  if (seen !== key) {
    setSeen(key);
    setAt({ index: 0, shown: examples[0]?.length ?? 0, clearing: false });
  }
  const full = examples[at.index % Math.max(1, count)] ?? "";
  const still = reduced || paused || count < 2;
  React.useEffect(() => {
    if (still) return;
    const typed = at.shown >= full.length;
    const wait = at.clearing ? CLEAR_CHAR_MS : typed ? HOLD_MS : TYPE_CHAR_MS;
    const timer = window.setTimeout(() => {
      setAt((was) => {
        if (!was.clearing && was.shown < full.length)
          return { ...was, shown: was.shown + 1 };
        if (!was.clearing) return { ...was, clearing: true };
        if (was.shown > 0) return { ...was, shown: was.shown - 1 };
        return { index: (was.index + 1) % count, shown: 0, clearing: false };
      });
    }, wait);
    return () => window.clearTimeout(timer);
  }, [still, at, full, count]);
  if (!count) return "";
  if (reduced) return examples[0]!;
  // Paused mid-word: the whole of the current ask, never half of it.
  if (paused) return full;
  return full.slice(0, at.shown);
}

/** Props accepted by `TypingPlaceholder`. */
export interface TypingPlaceholderProps
  extends
    TypingExamples,
    UseTypingPlaceholderOptions,
    Omit<React.ComponentPropsWithRef<"span">, "children"> {}

/**
 * `TypingPlaceholder` — the person's example asks typing themselves out in a prompt's muted ink,
 * with a thin caret while it moves. The moving letters are hidden from assistive tech; the first
 * example is read once, still. Lay it where the field's placeholder sits (a resting Ask capsule).
 *
 * @example
 * <TypingPlaceholder examples={["Plan my day", "Why did Halo's margin drop in November?"]} />
 */
export function TypingPlaceholder({
  examples,
  paused,
  className,
  ...props
}: TypingPlaceholderProps) {
  const reduced = usePrefersReducedMotion();
  const text = useTypingPlaceholder(examples, { paused });
  if (!examples.length) return null;
  const moving = !reduced && !paused && examples.length > 1;
  return (
    <span
      data-slot="typing-placeholder"
      className={cn("min-w-0 truncate text-muted-foreground", className)}
      {...props}
    >
      <span aria-hidden>
        {text}
        {moving ? (
          <span
            data-slot="typing-placeholder-caret"
            className="ms-px inline-block h-[1.1em] w-px translate-y-0.5 animate-pulse bg-muted-foreground"
          />
        ) : null}
      </span>
      <span className="sr-only">{examples[0]}</span>
    </span>
  );
}
