// @vegastack underline@0.205.10 sha256-DIyro1OgLdaQzoS2p8FfT3+yeqfgxENw2j87ZE44b+0=

import * as React from "react";
import { cn } from "@vegastack/design";

/* ---
`Underline` is the look of a word smart input will interpret, or of a value it decided (smart-input.md
› Underline): dotted in the text's own ink when it is sure, amber when it wants you to check, plain
when you set it by hand (and then never changed again). `open` marks the word whose picker is
showing: a soft wash drawn with a spread shadow, so the text never moves.
--- */

/** Who decided a value: smart input and sure (dotted), unsure (amber), or you (plain). */
export type UnderlineMark = "sure" | "check" | "set";

/**
 * The classes of an underlined word, for a part that draws its own element (a picker's trigger).
 *
 * @example
 * <button className={underlineClass("check", open)}>Rohit</button>
 */
export function underlineClass(mark: UnderlineMark = "sure", open = false) {
  return cn(
    "rounded-mark transition-[background-color,box-shadow,text-decoration-color] duration-quick",
    mark !== "set" &&
      "underline decoration-dotted decoration-[1.5px] underline-offset-[0.3em] [text-decoration-skip-ink:none]",
    mark === "sure" &&
      "decoration-foreground/45 hover:decoration-foreground/75",
    mark === "check" && "text-tag-orange-text decoration-tag-orange",
    open &&
      "bg-foreground/7 shadow-[0_0_0_3px_color-mix(in_oklch,var(--foreground)_7%,transparent)] decoration-foreground/70",
  );
}

/**
 * The same look on the value inside a phrase, its `<b>`: "due **Fri 25 Dec**" dots the date alone.
 * For a part that takes the whole phrase as one node (`DecisionLine`, `DecisionsSent`).
 *
 * @example
 * <span className={underlineValueClass("sure")}>due <b>Fri 25 Dec</b></span>
 */
export function underlineValueClass(mark: UnderlineMark = "sure") {
  return cn(
    mark !== "set" &&
      "[&_b]:underline [&_b]:decoration-[1.5px] [&_b]:decoration-dotted [&_b]:underline-offset-[0.3em]",
    mark === "sure" && "[&_b]:decoration-foreground/45",
    mark === "check" && "[&_b]:decoration-tag-orange",
  );
}

/** Props accepted by `Underline`. */
export interface UnderlineProps extends React.ComponentProps<"span"> {
  /** Who decided it. @default "sure" */
  mark?: UnderlineMark;
  /** Its picker is open: a wash that never shifts the text. @default false */
  open?: boolean;
}

/**
 * `Underline` — a word smart input will interpret, or a value it decided.
 *
 * @example
 * Remind <Underline>Rohit</Underline> about the quote <Underline mark="check">next week</Underline>
 */
export function Underline({
  mark = "sure",
  open = false,
  className,
  ...props
}: UnderlineProps) {
  return (
    <span
      data-slot="underline"
      data-mark={mark}
      data-open={open || undefined}
      {...props}
      className={cn(underlineClass(mark, open), className)}
    />
  );
}
