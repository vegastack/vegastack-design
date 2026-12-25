// @vegastack repeat-chip@0.205.10 sha256-5UpNtGqSu2dvb4oN+BUQMts5FgQMvrXTn3nIwxfHbto=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Repeat } from "lucide-react";

import { Button } from "@/components/ui/button";

/* ---
`RepeatChip` is a task's Repeat value in words, and the trigger of what changes it: a popover with
`RecurrencePicker` while nothing repeats, the repeat's own settings while it does. Four faces, told
apart by their words; only a stopped repeat takes the amber ink, because it needs someone.
--- */

/** How the repeat stands. */
export type RepeatFace = "none" | "live" | "stopped" | "ended";

/** Props accepted by `RepeatChip`. */
export interface RepeatChipProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children" | "size" | "variant" | "shape" | "loading"
> {
  /**
   * `none` offers a repeat, `live` says when, `stopped` was stopped by something that needs fixing,
   * `ended` ran to its end.
   */
  face: RepeatFace;
  /** `live`: the rule in words, written by the host ("Every week on Wednesday"). @default undefined */
  sentence?: string;
}

const WORDS: Record<RepeatFace, string> = {
  none: "Doesn't repeat",
  live: "Repeats",
  stopped: "Stopped repeating",
  ended: "Ended",
};

/** What a press does, after the words, for a screen reader. */
const ACTION: Record<RepeatFace, string> = {
  none: "Set a repeat",
  live: "Open repeat settings",
  stopped: "Open repeat settings",
  ended: "Repeat again",
};

/**
 * `RepeatChip` — a task's repeat in words, as the trigger that sets or opens it.
 *
 * @example
 * <Popover>
 *   <PopoverTrigger render={<RepeatChip face="none" />} />
 *   <PopoverContent><RecurrencePicker … /></PopoverContent>
 * </Popover>
 * @example
 * <RepeatChip face="live" sentence="Every week on Wednesday" onClick={openSettings} />
 */
export function RepeatChip({
  face,
  sentence,
  className,
  ...props
}: RepeatChipProps) {
  const words = face === "live" ? (sentence ?? WORDS.live) : WORDS[face];
  return (
    <Button
      data-slot="repeat-chip"
      data-face={face}
      variant="ghost"
      size="sm"
      aria-label={`${words}. ${ACTION[face]}`}
      className={cn(
        "max-w-full min-w-0 justify-start gap-1.5 px-1.5 font-normal",
        (face === "none" || face === "ended") && "text-muted-foreground",
        face === "stopped" && "text-tag-orange-text",
        className,
      )}
      {...props}
    >
      <Repeat aria-hidden className="size-3.5 shrink-0" />
      <span className="min-w-0 truncate">{words}</span>
    </Button>
  );
}
